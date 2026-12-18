# RNGBridgeUI

Web interface of [RNGBridge](https://github.com/wir-mo/RNGBridge), made with Vue 3, Vuetify 3 and Vite.

It is built into a single HTML file, which is compressed and embedded into the firmware as `cpp/index.html.gz.h`.

## Development
Needs Node.js 22 or newer.

```shell
npm ci
npm run serve   # development server with a mocked configuration
npm run lint
npm run build   # creates dist/index.html
```

Live data comes from the device using server-sent events, which are not mocked.

## Embedding
Pushing to `main` updates `cpp/index.html.gz.h` automatically. To test changes on a device before that, run this after
`npm run build`:

```shell
cp dist/index.html cpp/
cd cpp
gzip -9 -n index.html
python3 ../tools/bin2c.py --progmem index.html.gz
rm index.html.gz
```

Then build the firmware and update the submodule in RNGBridge.

## Structure
| File                     | Content                                       |
|:-------------------------|:----------------------------------------------|
| `src/App.vue`            | Dashboard and settings                        |
| `src/SoftwareUpdate.vue` | Version selection and installation            |
| `src/releases.js`        | Loads versions and software from GitHub       |
| `src/api_mixin.js`       | State and communication with the device       |
| `src/esp-api-mock.js`    | Mocked API for the development server         |

## License
[MIT](LICENSE)
