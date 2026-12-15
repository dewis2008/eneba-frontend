import { createCn } from "cn/config";

export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [{ text: ["body", "meta", "control", "card-title", "page-mobile", "page", "section", "featured-price"] }],
    },
  },
});
