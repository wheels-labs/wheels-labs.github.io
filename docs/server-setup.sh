#!/bin/sh
# Sets up what wheels needs on a server with Ubuntu or Debian, for the user who runs it:
#
#   sudo sh server-setup.sh
#
# It can be run again: what's there is left as it is. docs/server.md explains each step.
# wheels never runs it.
set -eu

user=${SUDO_USER:-}
if [ "$(id -u)" != 0 ] || [ -z "$user" ] || [ "$user" = root ]; then
  echo "Run it with sudo, as the user that wheels logs in as: sudo sh $0" >&2
  exit 2
fi
if ! command -v apt-get >/dev/null; then
  echo "This script only knows apt. Do the steps of docs/server.md by hand." >&2
  exit 2
fi
step() { echo "==> $*"; }

step "Installing KVM, libvirt and Podman"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -q -y --no-install-recommends \
  qemu-system-x86 qemu-utils libvirt-daemon-system libvirt-clients dnsmasq-base \
  podman netavark passt uidmap nftables catatonit

step "The storage pool default"
virsh="virsh -q -c qemu:///system"
if ! $virsh pool-info default >/dev/null 2>&1; then
  $virsh pool-define-as default dir --target /var/lib/libvirt/images
  $virsh pool-build default
fi
$virsh pool-info default | grep -q '^State: *running' || $virsh pool-start default
$virsh pool-autostart default

step "$user in the group libvirt"
usermod -aG libvirt "$user"

# next prints the first ID after all ranges in a file, from 100000 on.
next() { awk -F: 'BEGIN { n = 100000 } $2 + $3 > n { n = $2 + $3 } END { print n }' "$1"; }

step "IDs for the users in containers"
touch /etc/subuid /etc/subgid
if ! grep -q "^$user:" /etc/subuid; then
  first=$(next /etc/subuid)
  usermod --add-subuids "$first-$((first + 65535))" "$user"
fi
if ! grep -q "^$user:" /etc/subgid; then
  first=$(next /etc/subgid)
  usermod --add-subgids "$first-$((first + 65535))" "$user"
fi

step "Containers go on when $user logs out"
loginctl enable-linger "$user"

[ -e /dev/kvm ] || echo "WARNING: there's no /dev/kvm, so VMs can't run here. Switch virtualization on in the firmware." >&2
version=$(podman version --format '{{.Client.Version}}')
case "$version" in
5.[7-9]* | 5.[1-9][0-9]* | [6-9].* | [1-9][0-9]*.*) ;;
*) echo "WARNING: this is Podman $version, and spots on podman need 5.7 or later. Spots on kvm don't." >&2 ;;
esac

echo "Done. Check it from your own machine, with wheels doctor."
