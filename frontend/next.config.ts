import type { NextConfig } from "next";
import { EXERCISE_IMAGE_BASE_URL } from "./src/lib/config";

const nextConfig: NextConfig = {
  images: {
    // Exercise photos are served through Next's optimiser so lists get small thumbnails.
    remotePatterns: [new URL(`${EXERCISE_IMAGE_BASE_URL}/**`)],
  },
};

export default nextConfig;
