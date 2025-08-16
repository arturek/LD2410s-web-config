# LD2410s configurator

<!-- ![Screenshot showing LD2410s configurator in browser window](./screenshot.png) -->

Display radar data and configure your LD2410S motion sensor, right from the browser! The aim of this project is to improve on the hard-to-use Windows-only tooling provided by HiLink.

This project is based on the tool created for [2410B or 2410C](https://github.com/albertnis/ld2410-configurator). The HLK-2410S sensor, despite similar name, has different features and API.

This project is WIP and not all operations are working.

<!-- Visit the configurator at [ld2410.albert.nz](https://ld2410.albert.nz). -->

Features:

- Easy to use without any coding
- Cross platform
- Only software dependency is a supported browser
- Compatible with LD2410S

## Documentation
- [Documents](https://drive.google.com/drive/folders/1wC8KC-DaNavNbpeVouZ1HdiBzZ9YrAcg)
  - [API](https://drive.google.com/drive/folders/1wC8KC-DaNavNbpeVouZ1HdiBzZ9YrAcg)
## Usage and compatibility

<!-- LD2410 is hosted by Cloudflare Pages at [ld2410.albert.nz](https://ld2410.albert.nz). It can be used from any browser that supports the [WebSerial API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Serial_API) (Chrome, Edge or Opera as at time of writing). Simply go to the site and follow the instructions to get started! You will need a serial adapter such as CP2102. 

If you prefer, you can run the tool locally. Simply clone, install and run it using the instructions below.
-->

The tool can be run locally. Simply clone, install and run it using the instructions below.

## Develop

```bash
npm install
```

```bash
npm run dev -- --open
```

## Build

```bash
npm run build
```

## Linting and formatting

ESLint is used for linting.

```bash
npm run lint      # check
npm run lint:fix  # fix all auto-fixable issues
```

Prettier is used for formatting.

```bash
npm run format       # check
npm run format:fix   # auto-format
```
