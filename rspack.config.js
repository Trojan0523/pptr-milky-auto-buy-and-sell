/*
 * @Author: BuXiongYu
 * @Date: 2025-09-02 23:04:16
 * @LastEditors: BuXiongYu
 * @LastEditTime: 2025-09-02 23:24:47
 * @Description: 请填写简介
 */
const path = require("node:path");

/** @type {import('@rspack/cli').Configuration} */
module.exports = {
	entry: "./src/index.ts",
	target: "node",
	mode: "development",
	output: {
		path: path.resolve(__dirname, "dist"),
		filename: "index.js",
		clean: true,
	},
	resolve: {
		extensions: [".ts", ".js"],
	},
	module: {
		rules: [
			{
				test: /\.ts$/,
				use: [
					{
						loader: "builtin:swc-loader",
						options: {
							jsc: {
								parser: {
									syntax: "typescript",
									decorators: true,
								},
								transform: {
									decoratorMetadata: true,
								},
								target: "es2022",
							},
						},
					},
				],
				exclude: /node_modules/,
			},
		],
	},
	externals: {
		// Don't bundle puppeteer as it needs to access local chromium
		puppeteer: "commonjs puppeteer",
	},
	devtool: "source-map",
};
 