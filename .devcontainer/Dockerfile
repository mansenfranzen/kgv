FROM mcr.microsoft.com/devcontainers/base:2-bookworm

# Installs every PEM certificate (*.crt, *.pem) from the git-ignored certs/ directory, e.g. a corporate root CA.
# update-ca-certificates only picks up files with a .crt extension, so each file is installed under that name.
COPY certs/ /tmp/certs/
RUN for cert in /tmp/certs/*.crt /tmp/certs/*.pem; do \
        [ -f "${cert}" ] || continue; \
        openssl x509 -in "${cert}" -noout || { echo "Not a PEM certificate: ${cert}" >&2; exit 1; }; \
        install -m 644 "${cert}" "/usr/local/share/ca-certificates/$(basename "${cert%.*}").crt" || exit 1; \
    done \
    && update-ca-certificates \
    && rm -rf /tmp/certs

# Node.js bundles its own CA list; extend it so npm, Astro and Playwright trust the certificates above.
ENV NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt

RUN apt-get update \
    && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        git \
        jq \
    && rm -rf /var/lib/apt/lists/*

# Node.js LTS with npm, taken from the official image built for the same Debian release.
COPY --from=node:26-bookworm-slim /usr/local/bin/node /usr/local/bin/node
COPY --from=node:26-bookworm-slim /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/npm
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

# Declared here rather than at the top so bumping the version does not invalidate the layers above.
ARG PLAYWRIGHT_VERSION

# Install browsers to a shared path instead of root's home so the vscode user can use them, or add other versions.
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

# --with-deps also apt-installs the system libraries Chromium needs.
RUN npm install -g "playwright@${PLAYWRIGHT_VERSION}" \
    && playwright install --with-deps chromium \
    && chmod -R a+rwX "${PLAYWRIGHT_BROWSERS_PATH}" \
    && npm cache clean --force \
    && rm -rf /var/lib/apt/lists/*
