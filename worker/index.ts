import { handlePortalRequest, type PortalWorkerEnv } from './router';

export default {
  async fetch(request: Request, env: PortalWorkerEnv): Promise<Response> {
    return handlePortalRequest(request, env);
  },
};
