export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "subject-case": [2, "always", "lower-case"],
    // A scope is required, so Nx Release and the history show which project a commit belongs to.
    // Add a scope here when the workspace gains a project.
    "scope-empty": [2, "never"],
    "scope-enum": [
      2,
      "always",
      ["mobile", "libs", "repo", "deps", "ci", "release"],
    ],
  },
};
