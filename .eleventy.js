module.exports = function (eleventyConfig) {
    // Copy static assets through unchanged. Paths are relative to the repo
    // root, not the input dir.
    eleventyConfig.addPassthroughCopy("src/media");
    eleventyConfig.addPassthroughCopy("src/styles");
    eleventyConfig.addPassthroughCopy("src/scripts");

    return {
        dir: {
            input: "src",
            output: "dist",
            includes: "_includes",   // resolved relative to input → src/_includes
        },
        htmlTemplateEngine: "njk",
        markdownTemplateEngine: "njk",
    };
};
