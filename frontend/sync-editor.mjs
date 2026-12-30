import {cpSync} from 'node:fs';

// Load Monaco and its workers from the local app, including when offline.
cpSync('node_modules/monaco-editor/min/vs', 'public/monaco/vs', {recursive:true});
