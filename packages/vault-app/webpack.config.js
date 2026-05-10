const { ModuleFederationPlugin } = require('webpack').container;
const { AngularWebpackPlugin } = require('@ngtools/webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const webpack = require('webpack');
const path = require('path');

module.exports = (env, argv) => {
  const isProd = argv.mode === 'production';

  return {
    entry: './src/main.ts',
    resolve: {
      extensions: ['.ts', '.tsx', '.js', '.mjs'],
      // Required for rxjs and Angular ESM packages that omit file extensions
      fullySpecified: false,
    },
    module: {
      rules: [
        {
          // @ngtools/webpack handles ALL TypeScript via Angular's compiler (AOT)
          test: /\.[cm]?[jt]sx?$/,
          loader: '@ngtools/webpack',
          exclude: /node_modules/,
        },
        {
          test: /\.css$/,
          use: ['style-loader', 'css-loader', 'postcss-loader'],
        },
      ],
    },
    plugins: [
      new ModuleFederationPlugin({
        name: 'vault_app',
        // Path must match shell's remote URL: http://localhost:3001/assets/remoteEntry.js
        filename: 'assets/remoteEntry.js',
        exposes: {
          // bootstrap.ts is a React wrapper that mounts the Angular app
          './VaultApp': './src/bootstrap.ts',
        },
        shared: {
          // React is a singleton provided by the shell — vault-app piggybacks on it
          // rather than bundling its own copy (used only in bootstrap.ts bridge)
          react: { singleton: true, requiredVersion: '^18.3.0', eager: false },
          'react-dom': { singleton: true, requiredVersion: '^18.3.0', eager: false },
        },
      }),
      new AngularWebpackPlugin({
        tsconfig: path.resolve(__dirname, 'tsconfig.json'),
        jitMode: false, // AOT — required for production correctness
      }),
      new HtmlWebpackPlugin({
        template: './src/index.html',
      }),
      new webpack.DefinePlugin({
        'process.env.API_URL': JSON.stringify(process.env.API_URL || 'http://localhost:4000'),
      }),
    ],
    devServer: {
      port: 3001,
      // HMR + Zone.js cause double-patching of async APIs — disable it
      hot: false,
      // Wildcard ACAO is dev-only — required for cross-origin MF chunk loading from the shell.
      // In production, chunks are served via nginx with a restricted Access-Control-Allow-Origin.
      headers: isProd ? {} : {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'X-Requested-With, content-type, Authorization',
      },
    },
    output: {
      path: path.resolve(__dirname, 'dist'),
      // VAULT_APP_URL lets Docker/CI override the origin; falls back to localhost for dev.
      // 'auto' would also work but requires a <base href> in index.html.
      publicPath: process.env.VAULT_APP_URL
        ? `${process.env.VAULT_APP_URL}/`
        : 'http://localhost:3001/',
      uniqueName: 'vault_app',
      filename: '[name].js',
      clean: true,
    },
    optimization: {
      // runtimeChunk: false is required — MF needs each chunk to be self-contained
      runtimeChunk: false,
    },
    mode: isProd ? 'production' : 'development',
    devtool: isProd ? false : 'eval-source-map',
  };
};
