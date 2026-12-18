export const GRAPHQL_ENDPOINT = (
    import.meta.env.VITE_GRAPHQL_ENDPOINT || `${import.meta.env.BASE_URL}graphql`
).replace(/\/$/, "");