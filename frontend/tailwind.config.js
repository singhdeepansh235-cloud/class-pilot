export default {
    content: ["./index.html", "./src/**/*.{ts,tsx}"],
    theme: {
        extend: {
            colors: {
                ink: "#17251f",
                forest: "#184d3a",
                mint: "#e8f3ec",
                canvas: "#f6f8f5",
            },
            boxShadow: {
                card: "0 10px 34px rgba(24, 51, 39, 0.06)",
            },
        },
    },
    plugins: [],
};
