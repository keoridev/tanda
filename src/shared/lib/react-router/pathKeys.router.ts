export const pathKeys = {
  root: "/",
  admin() {
    return "/admin";
  },
  tanda: {
    root() {
      return "/";
    },
    tandaTest() {
      return "/test";
    },
    tandaLogin() {
      return "/login";
    },
    tandaResult() {
      return "/result";
    },
  },

  mentors: {
    root() {
      return "/mentors";
    },
    byId(mentorId: string) {
      return `/mentors/${mentorId}`;
    },
  },
};
