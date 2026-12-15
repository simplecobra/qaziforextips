#!/bin/bash
# Cloud Shell: show each instance's network and the open ports (read-only)
C=$OCI_TENANCY
for I in $(oci compute instance list --compartment-id $C --query 'data[?"lifecycle-state"==`RUNNING`].id' --raw-output | tr -d '[]", '); do
  N=$(oci compute instance get --instance-id $I --query 'data."display-name"' --raw-output)
  SN=$(oci compute instance list-vnics --instance-id $I --query 'data[0]."subnet-id"' --raw-output)
  IP=$(oci compute instance list-vnics --instance-id $I --query 'data[0]."public-ip"' --raw-output)
  V=$(oci network subnet get --subnet-id $SN --query 'data."vcn-id"' --raw-output)
  VN=$(oci network vcn get --vcn-id $V --query 'data."display-name"' --raw-output)
  echo "INSTANCE $N ip=$IP vcn=$VN"
  for SL in $(oci network subnet get --subnet-id $SN --query 'data."security-list-ids"' --raw-output | tr -d '[]", '); do
    oci network security-list get --security-list-id $SL --query 'data."ingress-security-rules"[].[protocol,source,"tcp-options"."destination-port-range".min,"udp-options"."destination-port-range".min]' --output json | tr -d '\n ' ; echo
  done
done
