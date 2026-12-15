#!/bin/bash
# short link for Oracle Cloud Shell (no hyphens to type): runs feed-node/oci-create.sh
curl -fsSL https://raw.githubusercontent.com/simplecobra/qaziforextips/main/feed-node/oci-create.sh | bash 2>&1 | tee ~/qft.log
