<<<<<<< HEAD
/** @type {import('tailwindcss').Config} */
export default {
=======
import type { Config } from 'tailwindcss';

const config: Config = {
>>>>>>> 70b565740a108a9da97a866c81036121a6a42b76
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
<<<<<<< HEAD
    extend: {},
  },
  plugins: [],
}
=======
    extend: {
      // 커스텀 색상(neon, darkcard) 제거
    },
  },
  plugins: [],
};

export default config;
>>>>>>> 70b565740a108a9da97a866c81036121a6a42b76
