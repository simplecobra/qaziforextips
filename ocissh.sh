#!/bin/bash
# Cloud Shell: run srvfix.sh on the QFT feed server over SSH
ssh -n -o StrictHostKeyChecking=accept-new -o ConnectTimeout=20 ubuntu@129.151.228.240 "curl -fsSL https://raw.githubusercontent.com/simplecobra/qaziforextips/main/srvfix.sh | sudo bash"
