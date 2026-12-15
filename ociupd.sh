#!/bin/bash
ssh -n -o StrictHostKeyChecking=accept-new -o ConnectTimeout=20 ubuntu@129.151.228.240 "sudo /usr/local/bin/qft-update; sleep 4; curl -s localhost:8787/__ver"
