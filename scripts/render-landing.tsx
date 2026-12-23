import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import Index from "../src/pages/Index";

export default function render() {
  return renderToStaticMarkup(<StaticRouter location="/"><Index /></StaticRouter>);
}
