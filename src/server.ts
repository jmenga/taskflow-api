import { createApp } from "./app.js"
import { config } from "./config.js"

const app = createApp()
app.listen(config.port, () => {
  console.log(`taskflow-api listening on :${config.port}`)
})
