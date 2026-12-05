const pages = process.env.GITHUB_PAGES === "true";
export default {env:{NEXT_PUBLIC_BASE_PATH:pages?"/MoneyKit":""},...(pages?{output:"export",basePath:"/MoneyKit",trailingSlash:true,images:{unoptimized:true}}:{})};
