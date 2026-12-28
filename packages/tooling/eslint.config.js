import { defineConfig, globalIgnores } from 'eslint/config';
import { base } from './eslint.js';

// The examples in fixtures/ break the rules on purpose.
export default defineConfig(globalIgnores(['fixtures/']), base);
