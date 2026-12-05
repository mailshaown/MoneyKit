const pages = process.env.GITHUB_PAGES === "true";
export default { ...(pages ? {output:"export",basePath:"/MoneyKit",trailingSlash:true,images:{unoptimized:true}} : {}) };
