import {SEO_TOOLS,SITE_URL,toolPath} from "@/lib/seo";
export const dynamic="force-static";
export default function sitemap(){return [{url:SITE_URL+"/"},...Object.keys(SEO_TOOLS).map(id=>({url:SITE_URL+toolPath(id)}))]}
