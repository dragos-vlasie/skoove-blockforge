import { forwardForms } from "@blox-cms/sdk/next";
export const GET = (request: Request) => forwardForms(request);
export const POST = (request: Request) => forwardForms(request);
