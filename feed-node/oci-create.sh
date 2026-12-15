#!/bin/bash
# Run inside Oracle Cloud Shell: creates the network + an Always Free VM for the QFT Feed and installs it.
set -uo pipefail
C="${OCI_TENANCY:?Cloud Shell sets OCI_TENANCY}"; R="${OCI_REGION:-}"
say() { echo; echo "=== $*"; }
q() { oci "$@" 2>/tmp/oci.err; }
say "Existing instances"; q compute instance list --compartment-id "$C" --query 'data[?"lifecycle-state"!=`TERMINATED`].{name:"display-name",shape:shape,state:"lifecycle-state"}' --output table
EX=$(q compute instance list --compartment-id "$C" --display-name qft-feed --query 'data[?"lifecycle-state"!=`TERMINATED`] | [0].id' --raw-output)
if [ -n "$EX" ] && [ "$EX" != "null" ]; then I="$EX"; say "qft-feed already exists"; else
say "Network"
V=$(q network vcn list --compartment-id "$C" --display-name qft-vcn --query 'data[0].id' --raw-output)
if [ -z "$V" ] || [ "$V" = "null" ]; then V=$(q network vcn create --compartment-id "$C" --cidr-blocks '["10.0.0.0/16"]' --display-name qft-vcn --dns-label qftvcn --wait-for-state AVAILABLE --query data.id --raw-output); fi
echo "vcn $V"
IGW=$(q network internet-gateway list --compartment-id "$C" --vcn-id "$V" --query 'data[0].id' --raw-output)
if [ -z "$IGW" ] || [ "$IGW" = "null" ]; then IGW=$(q network internet-gateway create --compartment-id "$C" --vcn-id "$V" --is-enabled true --display-name qft-igw --wait-for-state AVAILABLE --query data.id --raw-output); fi
RT=$(q network vcn get --vcn-id "$V" --query 'data."default-route-table-id"' --raw-output)
q network route-table update --rt-id "$RT" --route-rules "[{\"destination\":\"0.0.0.0/0\",\"destinationType\":\"CIDR_BLOCK\",\"networkEntityId\":\"$IGW\"}]" --force >/dev/null
SL=$(q network vcn get --vcn-id "$V" --query 'data."default-security-list-id"' --raw-output)
q network security-list update --security-list-id "$SL" --force \
  --ingress-security-rules '[{"protocol":"6","source":"0.0.0.0/0","tcpOptions":{"destinationPortRange":{"min":22,"max":22}}},{"protocol":"6","source":"0.0.0.0/0","tcpOptions":{"destinationPortRange":{"min":80,"max":80}}},{"protocol":"6","source":"0.0.0.0/0","tcpOptions":{"destinationPortRange":{"min":443,"max":443}}},{"protocol":"1","source":"0.0.0.0/0","icmpOptions":{"type":3,"code":4}}]' \
  --egress-security-rules '[{"protocol":"all","destination":"0.0.0.0/0"}]' >/dev/null
SN=$(q network subnet list --compartment-id "$C" --vcn-id "$V" --query 'data[0].id' --raw-output)
if [ -z "$SN" ] || [ "$SN" = "null" ]; then SN=$(q network subnet create --compartment-id "$C" --vcn-id "$V" --cidr-block 10.0.0.0/24 --display-name qft-subnet --dns-label qftsub --wait-for-state AVAILABLE --query data.id --raw-output); fi
echo "subnet $SN"
[ -f ~/.ssh/id_rsa ] || ssh-keygen -t rsa -b 4096 -N "" -f ~/.ssh/id_rsa -q
cat > /tmp/ud.sh <<'UD'
#!/bin/bash
curl -fsSL https://raw.githubusercontent.com/simplecobra/qaziforextips/main/feed-node/bootstrap.sh -o /root/qft-bootstrap.sh && bash /root/qft-bootstrap.sh
UD
ADS=$(q iam availability-domain list --compartment-id "$C" --query 'data[].name' --raw-output | tr -d '[]", ' | grep .)
try() { # shape ocpus mem
  local SH=$1 IMG; IMG=""
  for ver in 24.04 22.04; do IMG=$(q compute image list --compartment-id "$C" --operating-system "Canonical Ubuntu" --operating-system-version "$ver" --shape "$SH" --sort-by TIMECREATED --query 'data[?!contains("display-name",`Minimal`)] | [0].id' --raw-output); [ -n "$IMG" ] && [ "$IMG" != "null" ] && break; done
  echo "image for $SH: $IMG"
  for AD in $ADS; do
    say "Launching $SH in $AD"
    if [ "$SH" = "VM.Standard.A1.Flex" ]; then CFG=(--shape-config "{\"ocpus\":$2,\"memoryInGBs\":$3}"); else CFG=(); fi
    I=$(q compute instance launch --compartment-id "$C" --availability-domain "$AD" --shape "$SH" "${CFG[@]}" --image-id "$IMG" --subnet-id "$SN" --assign-public-ip true --display-name qft-feed --ssh-authorized-keys-file ~/.ssh/id_rsa.pub --user-data-file /tmp/ud.sh --wait-for-state RUNNING --max-wait-seconds 600 --query data.id --raw-output)
    if [ -n "$I" ] && [ "$I" != "null" ]; then return 0; fi
    echo "failed: $(head -c 400 /tmp/oci.err)"
  done; return 1; }
try VM.Standard.A1.Flex 2 12 || try VM.Standard.A1.Flex 1 6 || try VM.Standard.E2.1.Micro || { say "Could not create (capacity). Try again later."; exit 1; }
fi
IP=$(q compute instance list-vnics --instance-id "$I" --query 'data[0]."public-ip"' --raw-output)
say "DONE"
echo "QFT_FEED_IP=$IP"
echo "QFT_FEED_URL=https://${IP//./-}.sslip.io"
echo "(installation continues on the server for ~3-5 minutes)"
