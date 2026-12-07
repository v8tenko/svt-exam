export const QUERY_CLIENT_OPTIONS = {
  defaultOptions: {
    queries: {
      retry: (count, error) => !(error.status < 500) && count < 2,
    },
  },
};
