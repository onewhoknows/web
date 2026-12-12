# `npm run cf:align`
- Cloudflare Workers currently reports `node@24.22.1 npm@10.9.2` in its deployment logs
- To verify the version Cloudflare is using, look for the following line in the deployment logs: `Detected the following tools from environment: npm@10.9.2, nodejs@24.22.1`
- If `volta` is not installed locally (required for `npm run cf:align`) then:
    - `curl https://get.volta.sh | bash`
    - `open ~/.bashrc`
    - Add to the `~/.bashrc` and `~/.zshrc` file:
        ```txt
        export VOLTA_HOME="$HOME/.volta"
        export PATH="$VOLTA_HOME/bin:$PATH"
        ```
    - Save `~/.bashrc` file
    - Try again in new bash terminal
- We explicitly use the same versions as Cloudflare to minimize differences in lockfile generation and dependency resolution between local and prod
    - Cloudflare uses `npm ci` during deployment. Unlike `npm install`, `npm ci`:
      - Removes the existing `node_modules` before installing
      - Installs dependencies according to `package-lock.json`
      - Does not update or regenerate `package-lock.json`
- If Cloudflare changes its version(s), update `npm run cf:align` to align

# `npm run reinstall`
- Runs `npm run cf:align`
- Wipes node_modules and package-lock.json to clear drifted/corrupted dependency trees
- Forces npm to drop cached tarballs
    - Tarballs are compressed archive file containing a package's source code
    - Clearing the cache (`npm cache clean --force`) deletes stored tarballs
    - NPM has to fetch fresh copies from the registry instead of reusing potentially corrupted or stale local archives
- Installs fresh packages from package.json
