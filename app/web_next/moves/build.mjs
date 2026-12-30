// node build.mjs: player/ + three.js -> ../public/moves3d.js, which the app loads the first time an exercise is opened
import { build } from 'esbuild'
await build({ entryPoints: ['player/index.ts'], bundle: true, minify: true, format: 'iife', globalName: 'Moves3D', target: ['chrome111', 'safari16.4', 'firefox113'], legalComments: 'inline', outfile: '../public/moves3d.js', logLevel: 'info',
  banner: { js: '/* TalktoFit 3D Exercises, MIT, Copyright (c) 2026 Mustafa Cihat Aykas, https://github.com/cihataykas/talktofit-3d-exercises (changed for this app). three.js, MIT, Copyright 2010-2026 three.js authors. */' } })
