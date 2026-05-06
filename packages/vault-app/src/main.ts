// Zone.js MUST be the very first import — it patches Promise, setTimeout, etc.
// before Angular's change detection machinery is set up.
import 'zone.js';
// Custom webpack builds do not run Angular's full CLI linker pipeline for every
// partially compiled Angular package. Load the JIT compiler before bootstrap so
// Angular can compile framework injectables such as PlatformLocation at runtime.
import '@angular/compiler';

// Dynamic import creates an async boundary so Zone.js finishes patching before
// Angular bootstraps. Also required for Module Federation chunk splitting.
import('./bootstrap').catch(console.error);
