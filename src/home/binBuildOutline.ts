/// <reference types="node" />

// src/home/binBuildOutline.ts

// Thin entrypoint delegating to binBuildOutlineImplementation.ts so test
// runners can reset/re-import module state cleanly without re-executing
// top-level side effects (file writes, logging, and process.exit).

import { binBuildOutlineImplementation } from './binBuildOutlineImplementation.ts'

binBuildOutlineImplementation()
