Build ready to start ▶️
>> Cloning github.com/Ihsanshan27/digital-wedding-invitation.git commit sha cd1ab083a05ee924045e36766fb0cb468fc9a61f into /builder/workspace
Initialized empty Git repository in /builder/workspace/.git/
From https://github.com/Ihsanshan27/digital-wedding-invitation
 * branch            cd1ab083a05ee924045e36766fb0cb468fc9a61f -> FETCH_HEAD
HEAD is now at cd1ab08 fix
Starting Docker daemon...
Waiting for the Docker daemon to start...
done
Timer: Analyzer started at 2026-10-30T06:19:04Z
Timer: Analyzer ran for 3.18474369s and ended at 2026-10-30T06:19:07Z
Timer: Detector started at 2026-10-30T06:19:07Z
4 of 6 buildpacks participating
koyeb/build-command-nodejs 0.1.0
heroku/nodejs-engine       3.6.5
heroku/nodejs-npm-install  3.6.5
heroku/procfile            4.2.1
Timer: Detector ran for 111.914413ms and ended at 2026-10-30T06:19:08Z
Timer: Restorer started at 2026-10-30T06:19:09Z
Skipping buildpack layer analysis
Timer: Restorer ran for 953.845165ms and ended at 2026-10-30T06:19:09Z
Timer: Builder started at 2026-10-30T06:19:11Z
[INFO] Found custom build command: 'npm install && npm run build'
 
## Heroku Node.js Engine
 
- Checking Node.js version
  - Node.js version not specified, using `22.x`
  - Resolved Node.js version: `22.15.1`
- Installing Node.js distribution
  - Downloading Node.js `22.15.1 (linux-amd64)` from https://nodejs.org/download/release/v22.15.1/node-v22.15.1-linux-x64.tar.gz ... (< 0.1s)
  - Verifying checksum
  - Extracting Node.js `22.15.1 (linux-amd64)`
  - Installing Node.js `22.15.1 (linux-amd64)` ... (< 0.1s)
- Done (finished in 1.1s)
 
## Heroku Node.js npm Install
 
- Installing node modules
  - Using npm version `10.9.2`
  - Creating npm cache
  - Configuring npm cache directory
  - Running `npm ci "--production=false"`
 
      npm warn config production Use `--omit=dev` instead.
      npm warn EBADENGINE Unsupported engine {
      npm warn EBADENGINE   package: '@zxing/library@0.23.0',
      npm warn EBADENGINE   required: { node: '>= 24.0.0' },
      npm warn EBADENGINE   current: { node: 'v22.15.1', npm: '10.9.2' }
      npm warn EBADENGINE }
      npm warn deprecated rimraf@3.0.2: Rimraf versions prior to v4 are no longer supported
      npm warn deprecated inflight@1.0.6: This module is not supported, and leaks memory. Do not use it. Check out lru-cache if you want a good and tested way to coalesce async requests by a key value, which is much more comprehensive and powerful.
      npm warn deprecated @humanwhocodes/object-schema@2.0.3: Use @eslint/object-schema instead
      npm warn deprecated @humanwhocodes/config-array@0.13.0: Use @eslint/config-array instead
      npm warn deprecated rimraf@2.7.1: Rimraf versions prior to v4 are no longer supported
      npm warn deprecated glob@7.2.3: Old versions of glob are not supported, and contain widely publicized security vulnerabilities, which have been fixed in the current version. Please update. Support for old versions may be purchased (at exorbitant rates) by contacting i@izs.me
      npm warn deprecated glob@7.2.3: Old versions of glob are not supported, and contain widely publicized security vulnerabilities, which have been fixed in the current version. Please update. Support for old versions may be purchased (at exorbitant rates) by contacting i@izs.me
      npm warn deprecated eslint@8.57.1: This version is no longer supported. Please see https://eslint.org/version-support for other options.
 
      > multi-tenant-wedding-invitation@0.1.0 postinstall
      > prisma generate
 
      Prisma schema loaded from prisma/schema.prisma
 
      ✔ Generated Prisma Client (v5.22.0) to ./node_modules/@prisma/client in 68ms
 
      Start by importing your Prisma Client (See: https://pris.ly/d/importing-client)
 
      Tip: Want to react to database changes in your app as they happen? Discover how with Pulse: https://pris.ly/tip-1-pulse
 
 
      added 392 packages, and audited 393 packages in 7s
 
      104 packages are looking for funding
        run `npm fund` for details
 
      1 moderate severity vulnerability
 
      To address all issues, run:
        npm audit fix
 
      Run `npm audit` for details.
 
  - Done (6.7s)
- Running scripts
  - Running `npm run build`
 
 
      > multi-tenant-wedding-invitation@0.1.0 build
      > npm run build:client && npm run build:server
 
 
      > multi-tenant-wedding-invitation@0.1.0 build:client
      > vite build
 
      (!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
        - ESM syntax in a file loaded as CommonJS (vite.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
      Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.
      vite v8.3.5 building client environment for production...
      transforming...
      ✓ 2259 modules transformed.
      rendering chunks...
      computing gzip size...
      dist/index.html                     0.71 kB │ gzip:   0.44 kB
      dist/assets/index-b3d_jLyt.css     57.52 kB │ gzip:  10.81 kB
      dist/assets/index-DQBdY8NH.js   1,381.06 kB │ gzip: 366.80 kB
 
      [plugin builtin:vite-reporter] 
      (!) Some chunks are larger than 500 kB after minification. Consider:
      - Using dynamic import() to code-split the application
      - Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
      - Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
      ✓ built in 742ms
 
      > multi-tenant-wedding-invitation@0.1.0 build:server
      > tsc -p tsconfig.server.json
 
  - Done (2.1s)
  - Running `npm run heroku-postbuild`
 
 
      > multi-tenant-wedding-invitation@0.1.0 heroku-postbuild
      > npm install && npm run build
 
      npm warn EBADENGINE Unsupported engine {
      npm warn EBADENGINE   package: '@zxing/library@0.23.0',
      npm warn EBADENGINE   required: { node: '>= 24.0.0' },
      npm warn EBADENGINE   current: { node: 'v22.15.1', npm: '10.9.2' }
      npm warn EBADENGINE }
 
      > multi-tenant-wedding-invitation@0.1.0 postinstall
      > prisma generate
 
      Prisma schema loaded from prisma/schema.prisma
 
      ✔ Generated Prisma Client (v5.22.0) to ./node_modules/@prisma/client in 64ms
 
      Start by importing your Prisma Client (See: https://pris.ly/d/importing-client)
 
      Tip: Curious about the SQL queries Prisma ORM generates? Optimize helps you enhance your visibility: https://pris.ly/tip-2-optimize
 
      ┌─────────────────────────────────────────────────────────┐
      │  Update available 5.22.0 -> 8.0.0-rc.28                 │
      │                                                         │
      │  This is a major update - please follow the guide at    │
      │  https://pris.ly/d/major-version-upgrade                │
      │                                                         │
      │  Run the following to update                            │
      │    npm i --save-dev prisma@latest                       │
      │    npm i @prisma/client@latest                          │
      └─────────────────────────────────────────────────────────┘
 
      up to date, audited 393 packages in 1s
 
      104 packages are looking for funding
        run `npm fund` for details
 
      1 moderate severity vulnerability
 
      To address all issues, run:
        npm audit fix
 
      Run `npm audit` for details.
 
      > multi-tenant-wedding-invitation@0.1.0 build
      > npm run build:client && npm run build:server
 
 
      > multi-tenant-wedding-invitation@0.1.0 build:client
      > vite build
 
      (!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
        - ESM syntax in a file loaded as CommonJS (vite.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
      Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.
      vite v8.3.5 building client environment for production...
      transforming...
      ✓ 2259 modules transformed.
      rendering chunks...
      computing gzip size...
      dist/index.html                     0.71 kB │ gzip:   0.44 kB
      dist/assets/index-b3d_jLyt.css     57.52 kB │ gzip:  10.81 kB
      dist/assets/index-DQBdY8NH.js   1,381.06 kB │ gzip: 366.80 kB
 
      [plugin builtin:vite-reporter] 
      (!) Some chunks are larger than 500 kB after minification. Consider:
      - Using dynamic import() to code-split the application
      - Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
      - Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
      ✓ built in 648ms
 
      > multi-tenant-wedding-invitation@0.1.0 build:server
      > tsc -p tsconfig.server.json
 
  - Done (3.3s)
- Configuring default processes
  - Skipping default web process (Procfile detected)
- Done (finished in 12.5s)
 
## Procfile Buildpack
 
- Processes from `Procfile`
  - web: `npx prisma db push --skip-generate && npm run start`
- Done (finished in < 0.1s)
Timer: Builder ran for 13.664287978s and ended at 2026-10-30T06:19:24Z
Reusing layers from image 'registry01.prod.koyeb.com/k-435ca543-6b91-4524-94f8-ca2f614b76a7/98cdce8a-7374-4843-9a82-69376d9b10fb@sha256:307bff069a4007f82b3312667120ab0e000097bc20c82d461403c4912bc5dbef'
Timer: Exporter started at 2026-10-30T06:19:28Z
Reusing layer 'heroku/nodejs-engine:available_parallelism'
Reusing layer 'heroku/nodejs-engine:dist'
Reusing layer 'heroku/nodejs-engine:web_env'
Reusing layer 'heroku/nodejs-npm-install:npm_runtime_config'
Reusing layer 'buildpacksio/lifecycle:launch.sbom'
Adding 1/1 app layer(s)
Reusing layer 'buildpacksio/lifecycle:launcher'
Reusing layer 'buildpacksio/lifecycle:config'
Reusing layer 'buildpacksio/lifecycle:process-types'
Adding label 'io.buildpacks.lifecycle.metadata'
Adding label 'io.buildpacks.build.metadata'
Adding label 'io.buildpacks.project.metadata'
Setting default process type 'web'
Timer: Saving registry01.prod.koyeb.com/k-435ca543-6b91-4524-94f8-ca2f614b76a7/98cdce8a-7374-4843-9a82-69376d9b10fb:latest... started at 2026-10-30T06:19:32Z
*** Images (sha256:e264ba0d8a62be49974170b807f7e46de272274f70fdf192fa0ec7001fad41c1):
      registry01.prod.koyeb.com/k-435ca543-6b91-4524-94f8-ca2f614b76a7/98cdce8a-7374-4843-9a82-69376d9b10fb:latest
      registry01.prod.koyeb.com/k-435ca543-6b91-4524-94f8-ca2f614b76a7/98cdce8a-7374-4843-9a82-69376d9b10fb:132a7b8a-ad50-472c-8546-7844974859f6
Timer: Saving registry01.prod.koyeb.com/k-435ca543-6b91-4524-94f8-ca2f614b76a7/98cdce8a-7374-4843-9a82-69376d9b10fb:latest... ran for 7.474219562s and ended at 2026-10-30T06:19:40Z
Timer: Exporter ran for 11.450362053s and ended at 2026-10-30T06:19:40Z
Timer: Cache started at 2026-10-30T06:19:40Z
Reusing cache layer 'heroku/nodejs-engine:dist'
Adding cache layer 'heroku/nodejs-npm-install:npm_cache'
Timer: Cache ran for 6.095358841s and ended at 2026-10-30T06:19:46Z
