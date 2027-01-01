import { z } from 'zod';
export declare const sanityPostSchema: z.ZodObject<{
    _id: z.ZodString;
    _type: z.ZodLiteral<"post">;
    _createdAt: z.ZodString;
    _updatedAt: z.ZodString;
    title: z.ZodString;
    slug: z.ZodObject<{
        _type: z.ZodLiteral<"slug">;
        current: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        _type: "slug";
        current: string;
    }, {
        _type: "slug";
        current: string;
    }>;
    author: z.ZodOptional<z.ZodObject<{
        _type: z.ZodLiteral<"reference">;
        _ref: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        _type: "reference";
        _ref: string;
    }, {
        _type: "reference";
        _ref: string;
    }>>;
    mainImage: z.ZodOptional<z.ZodObject<{
        _type: z.ZodLiteral<"image">;
        asset: z.ZodObject<{
            _type: z.ZodLiteral<"reference">;
            _ref: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            _type: "reference";
            _ref: string;
        }, {
            _type: "reference";
            _ref: string;
        }>;
        alt: z.ZodOptional<z.ZodString>;
        caption: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
        alt?: string | undefined;
        caption?: string | undefined;
    }, {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
        alt?: string | undefined;
        caption?: string | undefined;
    }>>;
    categories: z.ZodOptional<z.ZodArray<z.ZodObject<{
        _type: z.ZodLiteral<"reference">;
        _ref: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        _type: "reference";
        _ref: string;
    }, {
        _type: "reference";
        _ref: string;
    }>, "many">>;
    publishedAt: z.ZodOptional<z.ZodString>;
    excerpt: z.ZodOptional<z.ZodString>;
    body: z.ZodOptional<z.ZodArray<z.ZodUnknown, "many">>;
}, "strip", z.ZodTypeAny, {
    title: string;
    _id: string;
    _type: "post";
    _createdAt: string;
    _updatedAt: string;
    slug: {
        _type: "slug";
        current: string;
    };
    author?: {
        _type: "reference";
        _ref: string;
    } | undefined;
    mainImage?: {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
        alt?: string | undefined;
        caption?: string | undefined;
    } | undefined;
    categories?: {
        _type: "reference";
        _ref: string;
    }[] | undefined;
    publishedAt?: string | undefined;
    excerpt?: string | undefined;
    body?: unknown[] | undefined;
}, {
    title: string;
    _id: string;
    _type: "post";
    _createdAt: string;
    _updatedAt: string;
    slug: {
        _type: "slug";
        current: string;
    };
    author?: {
        _type: "reference";
        _ref: string;
    } | undefined;
    mainImage?: {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
        alt?: string | undefined;
        caption?: string | undefined;
    } | undefined;
    categories?: {
        _type: "reference";
        _ref: string;
    }[] | undefined;
    publishedAt?: string | undefined;
    excerpt?: string | undefined;
    body?: unknown[] | undefined;
}>;
export type SanityPost = z.infer<typeof sanityPostSchema>;
export declare const sanityAuthorSchema: z.ZodObject<{
    _id: z.ZodString;
    _type: z.ZodLiteral<"author">;
    _createdAt: z.ZodString;
    _updatedAt: z.ZodString;
    name: z.ZodString;
    slug: z.ZodObject<{
        _type: z.ZodLiteral<"slug">;
        current: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        _type: "slug";
        current: string;
    }, {
        _type: "slug";
        current: string;
    }>;
    image: z.ZodOptional<z.ZodObject<{
        _type: z.ZodLiteral<"image">;
        asset: z.ZodObject<{
            _type: z.ZodLiteral<"reference">;
            _ref: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            _type: "reference";
            _ref: string;
        }, {
            _type: "reference";
            _ref: string;
        }>;
        alt: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
        alt?: string | undefined;
    }, {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
        alt?: string | undefined;
    }>>;
    bio: z.ZodOptional<z.ZodArray<z.ZodUnknown, "many">>;
    email: z.ZodOptional<z.ZodString>;
    social: z.ZodOptional<z.ZodObject<{
        twitter: z.ZodOptional<z.ZodString>;
        linkedin: z.ZodOptional<z.ZodString>;
        github: z.ZodOptional<z.ZodString>;
        website: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        twitter?: string | undefined;
        linkedin?: string | undefined;
        github?: string | undefined;
        website?: string | undefined;
    }, {
        twitter?: string | undefined;
        linkedin?: string | undefined;
        github?: string | undefined;
        website?: string | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    _id: string;
    _type: "author";
    _createdAt: string;
    _updatedAt: string;
    slug: {
        _type: "slug";
        current: string;
    };
    email?: string | undefined;
    image?: {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
        alt?: string | undefined;
    } | undefined;
    bio?: unknown[] | undefined;
    social?: {
        twitter?: string | undefined;
        linkedin?: string | undefined;
        github?: string | undefined;
        website?: string | undefined;
    } | undefined;
}, {
    name: string;
    _id: string;
    _type: "author";
    _createdAt: string;
    _updatedAt: string;
    slug: {
        _type: "slug";
        current: string;
    };
    email?: string | undefined;
    image?: {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
        alt?: string | undefined;
    } | undefined;
    bio?: unknown[] | undefined;
    social?: {
        twitter?: string | undefined;
        linkedin?: string | undefined;
        github?: string | undefined;
        website?: string | undefined;
    } | undefined;
}>;
export type SanityAuthor = z.infer<typeof sanityAuthorSchema>;
export declare const sanityCategorySchema: z.ZodObject<{
    _id: z.ZodString;
    _type: z.ZodLiteral<"category">;
    _createdAt: z.ZodString;
    _updatedAt: z.ZodString;
    title: z.ZodString;
    slug: z.ZodObject<{
        _type: z.ZodLiteral<"slug">;
        current: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        _type: "slug";
        current: string;
    }, {
        _type: "slug";
        current: string;
    }>;
    description: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    title: string;
    _id: string;
    _type: "category";
    _createdAt: string;
    _updatedAt: string;
    slug: {
        _type: "slug";
        current: string;
    };
    description?: string | undefined;
}, {
    title: string;
    _id: string;
    _type: "category";
    _createdAt: string;
    _updatedAt: string;
    slug: {
        _type: "slug";
        current: string;
    };
    description?: string | undefined;
}>;
export type SanityCategory = z.infer<typeof sanityCategorySchema>;
export declare const sanityProjectSchema: z.ZodObject<{
    _id: z.ZodString;
    _type: z.ZodLiteral<"project">;
    _createdAt: z.ZodString;
    _updatedAt: z.ZodString;
    title: z.ZodString;
    slug: z.ZodObject<{
        _type: z.ZodLiteral<"slug">;
        current: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        _type: "slug";
        current: string;
    }, {
        _type: "slug";
        current: string;
    }>;
    tagline: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodArray<z.ZodUnknown, "many">>;
    mainImage: z.ZodOptional<z.ZodObject<{
        _type: z.ZodLiteral<"image">;
        asset: z.ZodObject<{
            _type: z.ZodLiteral<"reference">;
            _ref: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            _type: "reference";
            _ref: string;
        }, {
            _type: "reference";
            _ref: string;
        }>;
        alt: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
        alt?: string | undefined;
    }, {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
        alt?: string | undefined;
    }>>;
    gallery: z.ZodOptional<z.ZodArray<z.ZodObject<{
        _type: z.ZodLiteral<"image">;
        asset: z.ZodObject<{
            _type: z.ZodLiteral<"reference">;
            _ref: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            _type: "reference";
            _ref: string;
        }, {
            _type: "reference";
            _ref: string;
        }>;
        alt: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
        alt?: string | undefined;
    }, {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
        alt?: string | undefined;
    }>, "many">>;
    technologies: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    demoUrl: z.ZodOptional<z.ZodString>;
    repoUrl: z.ZodOptional<z.ZodString>;
    publishedAt: z.ZodOptional<z.ZodString>;
    featured: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    title: string;
    _id: string;
    _type: "project";
    _createdAt: string;
    _updatedAt: string;
    slug: {
        _type: "slug";
        current: string;
    };
    description?: unknown[] | undefined;
    mainImage?: {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
        alt?: string | undefined;
    } | undefined;
    publishedAt?: string | undefined;
    tagline?: string | undefined;
    gallery?: {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
        alt?: string | undefined;
    }[] | undefined;
    technologies?: string[] | undefined;
    demoUrl?: string | undefined;
    repoUrl?: string | undefined;
    featured?: boolean | undefined;
}, {
    title: string;
    _id: string;
    _type: "project";
    _createdAt: string;
    _updatedAt: string;
    slug: {
        _type: "slug";
        current: string;
    };
    description?: unknown[] | undefined;
    mainImage?: {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
        alt?: string | undefined;
    } | undefined;
    publishedAt?: string | undefined;
    tagline?: string | undefined;
    gallery?: {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
        alt?: string | undefined;
    }[] | undefined;
    technologies?: string[] | undefined;
    demoUrl?: string | undefined;
    repoUrl?: string | undefined;
    featured?: boolean | undefined;
}>;
export type SanityProject = z.infer<typeof sanityProjectSchema>;
export declare const sanitySettingsSchema: z.ZodObject<{
    _id: z.ZodString;
    _type: z.ZodLiteral<"settings">;
    _createdAt: z.ZodString;
    _updatedAt: z.ZodString;
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    logo: z.ZodOptional<z.ZodObject<{
        _type: z.ZodLiteral<"image">;
        asset: z.ZodObject<{
            _type: z.ZodLiteral<"reference">;
            _ref: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            _type: "reference";
            _ref: string;
        }, {
            _type: "reference";
            _ref: string;
        }>;
    }, "strip", z.ZodTypeAny, {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
    }, {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
    }>>;
    socialLinks: z.ZodOptional<z.ZodArray<z.ZodObject<{
        platform: z.ZodString;
        url: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        platform: string;
        url: string;
    }, {
        platform: string;
        url: string;
    }>, "many">>;
    seo: z.ZodOptional<z.ZodObject<{
        ogImage: z.ZodOptional<z.ZodString>;
        twitterHandle: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        ogImage?: string | undefined;
        twitterHandle?: string | undefined;
    }, {
        ogImage?: string | undefined;
        twitterHandle?: string | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    title: string;
    _id: string;
    _type: "settings";
    _createdAt: string;
    _updatedAt: string;
    description?: string | undefined;
    logo?: {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
    } | undefined;
    socialLinks?: {
        platform: string;
        url: string;
    }[] | undefined;
    seo?: {
        ogImage?: string | undefined;
        twitterHandle?: string | undefined;
    } | undefined;
}, {
    title: string;
    _id: string;
    _type: "settings";
    _createdAt: string;
    _updatedAt: string;
    description?: string | undefined;
    logo?: {
        _type: "image";
        asset: {
            _type: "reference";
            _ref: string;
        };
    } | undefined;
    socialLinks?: {
        platform: string;
        url: string;
    }[] | undefined;
    seo?: {
        ogImage?: string | undefined;
        twitterHandle?: string | undefined;
    } | undefined;
}>;
export type SanitySettings = z.infer<typeof sanitySettingsSchema>;
export declare const sanityBlockContentSchema: z.ZodArray<z.ZodObject<{
    _type: z.ZodUnion<[z.ZodLiteral<"block">, z.ZodLiteral<"image">, z.ZodLiteral<"code">, z.ZodLiteral<"embed">]>;
    _key: z.ZodString;
    children: z.ZodOptional<z.ZodArray<z.ZodObject<{
        _type: z.ZodLiteral<"span">;
        _key: z.ZodString;
        text: z.ZodString;
        marks: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        style: z.ZodOptional<z.ZodEnum<["normal", "h1", "h2", "h3", "h4", "blockquote"]>>;
    }, "strip", z.ZodTypeAny, {
        text: string;
        _type: "span";
        _key: string;
        style?: "normal" | "h1" | "h2" | "h3" | "h4" | "blockquote" | undefined;
        marks?: string[] | undefined;
    }, {
        text: string;
        _type: "span";
        _key: string;
        style?: "normal" | "h1" | "h2" | "h3" | "h4" | "blockquote" | undefined;
        marks?: string[] | undefined;
    }>, "many">>;
    markDefs: z.ZodOptional<z.ZodArray<z.ZodObject<{
        _type: z.ZodUnion<[z.ZodLiteral<"link">, z.ZodLiteral<"internalLink">]>;
        _key: z.ZodString;
        href: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        _type: "link" | "internalLink";
        _key: string;
        href?: string | undefined;
    }, {
        _type: "link" | "internalLink";
        _key: string;
        href?: string | undefined;
    }>, "many">>;
    style: z.ZodOptional<z.ZodEnum<["normal", "h1", "h2", "h3", "h4", "blockquote"]>>;
}, "strip", z.ZodTypeAny, {
    _type: "code" | "image" | "block" | "embed";
    _key: string;
    style?: "normal" | "h1" | "h2" | "h3" | "h4" | "blockquote" | undefined;
    children?: {
        text: string;
        _type: "span";
        _key: string;
        style?: "normal" | "h1" | "h2" | "h3" | "h4" | "blockquote" | undefined;
        marks?: string[] | undefined;
    }[] | undefined;
    markDefs?: {
        _type: "link" | "internalLink";
        _key: string;
        href?: string | undefined;
    }[] | undefined;
}, {
    _type: "code" | "image" | "block" | "embed";
    _key: string;
    style?: "normal" | "h1" | "h2" | "h3" | "h4" | "blockquote" | undefined;
    children?: {
        text: string;
        _type: "span";
        _key: string;
        style?: "normal" | "h1" | "h2" | "h3" | "h4" | "blockquote" | undefined;
        marks?: string[] | undefined;
    }[] | undefined;
    markDefs?: {
        _type: "link" | "internalLink";
        _key: string;
        href?: string | undefined;
    }[] | undefined;
}>, "many">;
export type SanityBlockContent = z.infer<typeof sanityBlockContentSchema>;
export declare const SanitySchemas: {
    readonly post: z.ZodObject<{
        _id: z.ZodString;
        _type: z.ZodLiteral<"post">;
        _createdAt: z.ZodString;
        _updatedAt: z.ZodString;
        title: z.ZodString;
        slug: z.ZodObject<{
            _type: z.ZodLiteral<"slug">;
            current: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            _type: "slug";
            current: string;
        }, {
            _type: "slug";
            current: string;
        }>;
        author: z.ZodOptional<z.ZodObject<{
            _type: z.ZodLiteral<"reference">;
            _ref: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            _type: "reference";
            _ref: string;
        }, {
            _type: "reference";
            _ref: string;
        }>>;
        mainImage: z.ZodOptional<z.ZodObject<{
            _type: z.ZodLiteral<"image">;
            asset: z.ZodObject<{
                _type: z.ZodLiteral<"reference">;
                _ref: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                _type: "reference";
                _ref: string;
            }, {
                _type: "reference";
                _ref: string;
            }>;
            alt: z.ZodOptional<z.ZodString>;
            caption: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
            alt?: string | undefined;
            caption?: string | undefined;
        }, {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
            alt?: string | undefined;
            caption?: string | undefined;
        }>>;
        categories: z.ZodOptional<z.ZodArray<z.ZodObject<{
            _type: z.ZodLiteral<"reference">;
            _ref: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            _type: "reference";
            _ref: string;
        }, {
            _type: "reference";
            _ref: string;
        }>, "many">>;
        publishedAt: z.ZodOptional<z.ZodString>;
        excerpt: z.ZodOptional<z.ZodString>;
        body: z.ZodOptional<z.ZodArray<z.ZodUnknown, "many">>;
    }, "strip", z.ZodTypeAny, {
        title: string;
        _id: string;
        _type: "post";
        _createdAt: string;
        _updatedAt: string;
        slug: {
            _type: "slug";
            current: string;
        };
        author?: {
            _type: "reference";
            _ref: string;
        } | undefined;
        mainImage?: {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
            alt?: string | undefined;
            caption?: string | undefined;
        } | undefined;
        categories?: {
            _type: "reference";
            _ref: string;
        }[] | undefined;
        publishedAt?: string | undefined;
        excerpt?: string | undefined;
        body?: unknown[] | undefined;
    }, {
        title: string;
        _id: string;
        _type: "post";
        _createdAt: string;
        _updatedAt: string;
        slug: {
            _type: "slug";
            current: string;
        };
        author?: {
            _type: "reference";
            _ref: string;
        } | undefined;
        mainImage?: {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
            alt?: string | undefined;
            caption?: string | undefined;
        } | undefined;
        categories?: {
            _type: "reference";
            _ref: string;
        }[] | undefined;
        publishedAt?: string | undefined;
        excerpt?: string | undefined;
        body?: unknown[] | undefined;
    }>;
    readonly author: z.ZodObject<{
        _id: z.ZodString;
        _type: z.ZodLiteral<"author">;
        _createdAt: z.ZodString;
        _updatedAt: z.ZodString;
        name: z.ZodString;
        slug: z.ZodObject<{
            _type: z.ZodLiteral<"slug">;
            current: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            _type: "slug";
            current: string;
        }, {
            _type: "slug";
            current: string;
        }>;
        image: z.ZodOptional<z.ZodObject<{
            _type: z.ZodLiteral<"image">;
            asset: z.ZodObject<{
                _type: z.ZodLiteral<"reference">;
                _ref: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                _type: "reference";
                _ref: string;
            }, {
                _type: "reference";
                _ref: string;
            }>;
            alt: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
            alt?: string | undefined;
        }, {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
            alt?: string | undefined;
        }>>;
        bio: z.ZodOptional<z.ZodArray<z.ZodUnknown, "many">>;
        email: z.ZodOptional<z.ZodString>;
        social: z.ZodOptional<z.ZodObject<{
            twitter: z.ZodOptional<z.ZodString>;
            linkedin: z.ZodOptional<z.ZodString>;
            github: z.ZodOptional<z.ZodString>;
            website: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            twitter?: string | undefined;
            linkedin?: string | undefined;
            github?: string | undefined;
            website?: string | undefined;
        }, {
            twitter?: string | undefined;
            linkedin?: string | undefined;
            github?: string | undefined;
            website?: string | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        name: string;
        _id: string;
        _type: "author";
        _createdAt: string;
        _updatedAt: string;
        slug: {
            _type: "slug";
            current: string;
        };
        email?: string | undefined;
        image?: {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
            alt?: string | undefined;
        } | undefined;
        bio?: unknown[] | undefined;
        social?: {
            twitter?: string | undefined;
            linkedin?: string | undefined;
            github?: string | undefined;
            website?: string | undefined;
        } | undefined;
    }, {
        name: string;
        _id: string;
        _type: "author";
        _createdAt: string;
        _updatedAt: string;
        slug: {
            _type: "slug";
            current: string;
        };
        email?: string | undefined;
        image?: {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
            alt?: string | undefined;
        } | undefined;
        bio?: unknown[] | undefined;
        social?: {
            twitter?: string | undefined;
            linkedin?: string | undefined;
            github?: string | undefined;
            website?: string | undefined;
        } | undefined;
    }>;
    readonly category: z.ZodObject<{
        _id: z.ZodString;
        _type: z.ZodLiteral<"category">;
        _createdAt: z.ZodString;
        _updatedAt: z.ZodString;
        title: z.ZodString;
        slug: z.ZodObject<{
            _type: z.ZodLiteral<"slug">;
            current: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            _type: "slug";
            current: string;
        }, {
            _type: "slug";
            current: string;
        }>;
        description: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        title: string;
        _id: string;
        _type: "category";
        _createdAt: string;
        _updatedAt: string;
        slug: {
            _type: "slug";
            current: string;
        };
        description?: string | undefined;
    }, {
        title: string;
        _id: string;
        _type: "category";
        _createdAt: string;
        _updatedAt: string;
        slug: {
            _type: "slug";
            current: string;
        };
        description?: string | undefined;
    }>;
    readonly project: z.ZodObject<{
        _id: z.ZodString;
        _type: z.ZodLiteral<"project">;
        _createdAt: z.ZodString;
        _updatedAt: z.ZodString;
        title: z.ZodString;
        slug: z.ZodObject<{
            _type: z.ZodLiteral<"slug">;
            current: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            _type: "slug";
            current: string;
        }, {
            _type: "slug";
            current: string;
        }>;
        tagline: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodArray<z.ZodUnknown, "many">>;
        mainImage: z.ZodOptional<z.ZodObject<{
            _type: z.ZodLiteral<"image">;
            asset: z.ZodObject<{
                _type: z.ZodLiteral<"reference">;
                _ref: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                _type: "reference";
                _ref: string;
            }, {
                _type: "reference";
                _ref: string;
            }>;
            alt: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
            alt?: string | undefined;
        }, {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
            alt?: string | undefined;
        }>>;
        gallery: z.ZodOptional<z.ZodArray<z.ZodObject<{
            _type: z.ZodLiteral<"image">;
            asset: z.ZodObject<{
                _type: z.ZodLiteral<"reference">;
                _ref: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                _type: "reference";
                _ref: string;
            }, {
                _type: "reference";
                _ref: string;
            }>;
            alt: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
            alt?: string | undefined;
        }, {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
            alt?: string | undefined;
        }>, "many">>;
        technologies: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        demoUrl: z.ZodOptional<z.ZodString>;
        repoUrl: z.ZodOptional<z.ZodString>;
        publishedAt: z.ZodOptional<z.ZodString>;
        featured: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        title: string;
        _id: string;
        _type: "project";
        _createdAt: string;
        _updatedAt: string;
        slug: {
            _type: "slug";
            current: string;
        };
        description?: unknown[] | undefined;
        mainImage?: {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
            alt?: string | undefined;
        } | undefined;
        publishedAt?: string | undefined;
        tagline?: string | undefined;
        gallery?: {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
            alt?: string | undefined;
        }[] | undefined;
        technologies?: string[] | undefined;
        demoUrl?: string | undefined;
        repoUrl?: string | undefined;
        featured?: boolean | undefined;
    }, {
        title: string;
        _id: string;
        _type: "project";
        _createdAt: string;
        _updatedAt: string;
        slug: {
            _type: "slug";
            current: string;
        };
        description?: unknown[] | undefined;
        mainImage?: {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
            alt?: string | undefined;
        } | undefined;
        publishedAt?: string | undefined;
        tagline?: string | undefined;
        gallery?: {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
            alt?: string | undefined;
        }[] | undefined;
        technologies?: string[] | undefined;
        demoUrl?: string | undefined;
        repoUrl?: string | undefined;
        featured?: boolean | undefined;
    }>;
    readonly settings: z.ZodObject<{
        _id: z.ZodString;
        _type: z.ZodLiteral<"settings">;
        _createdAt: z.ZodString;
        _updatedAt: z.ZodString;
        title: z.ZodString;
        description: z.ZodOptional<z.ZodString>;
        logo: z.ZodOptional<z.ZodObject<{
            _type: z.ZodLiteral<"image">;
            asset: z.ZodObject<{
                _type: z.ZodLiteral<"reference">;
                _ref: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                _type: "reference";
                _ref: string;
            }, {
                _type: "reference";
                _ref: string;
            }>;
        }, "strip", z.ZodTypeAny, {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
        }, {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
        }>>;
        socialLinks: z.ZodOptional<z.ZodArray<z.ZodObject<{
            platform: z.ZodString;
            url: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            platform: string;
            url: string;
        }, {
            platform: string;
            url: string;
        }>, "many">>;
        seo: z.ZodOptional<z.ZodObject<{
            ogImage: z.ZodOptional<z.ZodString>;
            twitterHandle: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            ogImage?: string | undefined;
            twitterHandle?: string | undefined;
        }, {
            ogImage?: string | undefined;
            twitterHandle?: string | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        title: string;
        _id: string;
        _type: "settings";
        _createdAt: string;
        _updatedAt: string;
        description?: string | undefined;
        logo?: {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
        } | undefined;
        socialLinks?: {
            platform: string;
            url: string;
        }[] | undefined;
        seo?: {
            ogImage?: string | undefined;
            twitterHandle?: string | undefined;
        } | undefined;
    }, {
        title: string;
        _id: string;
        _type: "settings";
        _createdAt: string;
        _updatedAt: string;
        description?: string | undefined;
        logo?: {
            _type: "image";
            asset: {
                _type: "reference";
                _ref: string;
            };
        } | undefined;
        socialLinks?: {
            platform: string;
            url: string;
        }[] | undefined;
        seo?: {
            ogImage?: string | undefined;
            twitterHandle?: string | undefined;
        } | undefined;
    }>;
    readonly blockContent: z.ZodArray<z.ZodObject<{
        _type: z.ZodUnion<[z.ZodLiteral<"block">, z.ZodLiteral<"image">, z.ZodLiteral<"code">, z.ZodLiteral<"embed">]>;
        _key: z.ZodString;
        children: z.ZodOptional<z.ZodArray<z.ZodObject<{
            _type: z.ZodLiteral<"span">;
            _key: z.ZodString;
            text: z.ZodString;
            marks: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
            style: z.ZodOptional<z.ZodEnum<["normal", "h1", "h2", "h3", "h4", "blockquote"]>>;
        }, "strip", z.ZodTypeAny, {
            text: string;
            _type: "span";
            _key: string;
            style?: "normal" | "h1" | "h2" | "h3" | "h4" | "blockquote" | undefined;
            marks?: string[] | undefined;
        }, {
            text: string;
            _type: "span";
            _key: string;
            style?: "normal" | "h1" | "h2" | "h3" | "h4" | "blockquote" | undefined;
            marks?: string[] | undefined;
        }>, "many">>;
        markDefs: z.ZodOptional<z.ZodArray<z.ZodObject<{
            _type: z.ZodUnion<[z.ZodLiteral<"link">, z.ZodLiteral<"internalLink">]>;
            _key: z.ZodString;
            href: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            _type: "link" | "internalLink";
            _key: string;
            href?: string | undefined;
        }, {
            _type: "link" | "internalLink";
            _key: string;
            href?: string | undefined;
        }>, "many">>;
        style: z.ZodOptional<z.ZodEnum<["normal", "h1", "h2", "h3", "h4", "blockquote"]>>;
    }, "strip", z.ZodTypeAny, {
        _type: "code" | "image" | "block" | "embed";
        _key: string;
        style?: "normal" | "h1" | "h2" | "h3" | "h4" | "blockquote" | undefined;
        children?: {
            text: string;
            _type: "span";
            _key: string;
            style?: "normal" | "h1" | "h2" | "h3" | "h4" | "blockquote" | undefined;
            marks?: string[] | undefined;
        }[] | undefined;
        markDefs?: {
            _type: "link" | "internalLink";
            _key: string;
            href?: string | undefined;
        }[] | undefined;
    }, {
        _type: "code" | "image" | "block" | "embed";
        _key: string;
        style?: "normal" | "h1" | "h2" | "h3" | "h4" | "blockquote" | undefined;
        children?: {
            text: string;
            _type: "span";
            _key: string;
            style?: "normal" | "h1" | "h2" | "h3" | "h4" | "blockquote" | undefined;
            marks?: string[] | undefined;
        }[] | undefined;
        markDefs?: {
            _type: "link" | "internalLink";
            _key: string;
            href?: string | undefined;
        }[] | undefined;
    }>, "many">;
};
