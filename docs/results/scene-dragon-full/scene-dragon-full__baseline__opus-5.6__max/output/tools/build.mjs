import { build } from 'esbuild';
await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2022', outfile: 'dist/film.js', loader: { '.bin': 'binary' }, legalComments: 'eof', logLevel: 'info' });
