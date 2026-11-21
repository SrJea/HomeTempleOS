# hometempleos build environment. Run privileged; live-build needs mount/chroot.
FROM debian:trixie

ENV DEBIAN_FRONTEND=noninteractive LANG=C.UTF-8
RUN apt-get update && apt-get install -y --no-install-recommends \
        live-build debootstrap squashfs-tools xorriso \
        isolinux syslinux-common syslinux-utils \
        grub-pc-bin grub-efi-amd64-bin grub-common \
        mtools dosfstools \
        ca-certificates curl wget git rsync jq gnupg \
        imagemagick skopeo \
        nodejs npm \
    && npm install -g pnpm@9 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /repo
ENTRYPOINT []
CMD ["/repo/scripts/build-core.sh"]
