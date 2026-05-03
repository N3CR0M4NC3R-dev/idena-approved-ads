import typescript2 from 'rollup-plugin-typescript2';
import { dts } from 'rollup-plugin-dts';

export default [{
  input: 'src/index.ts',
  output: {
    dir: 'dist',
    format: 'esm',
    sourcemap: true,
  },
  plugins: [
    typescript2({
      include: ["src/**/*.ts", "src/**/*.tsx"],
      clean: true,
      useTsconfigDeclarationDir: true,
      tsconfig: './tsconfig.bundle.json',
    }),
  ],
}, {
  input: './types/index.d.ts',
  output: {
    file: './dist/index.d.ts',
  },
  plugins: [dts()],
}];
