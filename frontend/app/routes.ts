import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [index("routes/home.tsx"), route("/customers/:customerId/loan-offers", "routes/LoanOffers.tsx")] satisfies RouteConfig;
