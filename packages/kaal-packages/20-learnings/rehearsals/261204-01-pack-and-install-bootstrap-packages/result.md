# Pack and install the bootstrap packages

## Trial

Use the merged Pack command from [#3796](https://github.com/Kai-Hacks-AI/KAAL/pull/3796). Verify the three local source trees against their GitHub blobs. Use a seed PACKAGES tarball to run Pick and Pack on PACKAGES, then use the self-produced PACKAGES tarball to pick and pack TESTS and GUIDES. All three resulting tarballs are installed offline with lifecycle scripts disabled.

Environment: Node 24.22.3, npm 11.19.1, upstream Agent Skills CLI 0.1.1.

## Evidence

| Package | Source revision | Files | Selected content integrity | Tarball integrity |
| --- | --- | ---: | --- | --- |
| `@kaihacksai/kaal-packages@0.0.1-rc.0` | `63c7813baec99e7f57f13106ba464b6be2fb1a61` | 9 | `sha512-rokxGZ5wXM/WYAiHCQY4vGf3gSUlpnnZRRqQbpD5bj/Kwily/d22tHiAH6amKKG0at/3dPsRBDH1VwWdzkX1IA==` | `sha512-db8F/EJ9wkpIhgCYfT3W8+GsAbqH3J/Pyohi40nsviX/blzf6b55GBOvWrjYJASAHzybNTCrIx4FnuPTf/dgrw==` |
| `@kaihacksai/kaal-tests@0.0.1-rc.0` | `b815c975350a5b957f538bb4a3fbe02be42ca6d9` | 5 | `sha512-ffRWbO/udomNdqViz+rYVXyBwNMrk0bavO9PKcWa4ZbPdF+feHJ+TbefZ22/hVpqTUvzkt9GLpVXesRftta0JQ==` | `sha512-yN2jxkd6BvOqM1sfS6t9+2JSDGh7b8RM3AoagwylfQDo/sxeMGOBYegEFccsqAnMuXts6VlZnVW7pfLA4GA5ow==` |
| `@kaihacksai/kaal-guides@0.0.1-rc.0` | `cdf159258db986690b006caa224fb8fada66b0fd` | 8 | `sha512-+jw1gHvFOgGm1rr4opoc0w3itB+gNjJBFty5ZS045m2rNleNG9off4mcd0EmQI3vWXVw6eOfIJU8JsfJmwwmBg==` | `sha512-XwL8aslD/dV5Fhx3VrD9Yl7NdxxpuN1r/dCQgYgewAaNjmg6stKOfVcb+yMGe7zsmuWLPM1maCfx4QXq6lqx8g==` |

## Observed

- PACKAGES installed from the tarball it produced. The installed copy picked and packed both TESTS and GUIDES.
- TESTS installed, deployed its skill with `init` and ran one consumer test successfully.
- The GUIDES candidate installed and verified its own skill and the deployed TESTS skill. The evaluation guidance shipped. Eval cases, fixtures and recorded runs stayed in source.

GUIDES was the candidate from [#3797](https://github.com/Kai-Hacks-AI/KAAL/pull/3797). The trial used local tarballs in an Engineering fixture with an explicit discovery link. The digests above identify these trial artifacts.

## Second run

The reviewer rebuilt from the three source revisions above using Node 22. All three selected-content digests and all three tarball integrities matched the table exactly. Running Pack twice produced the same tarball.

TESTS and GUIDES installed offline and behaved as recorded. The npm engine warning was expected because the packages declare Node 24 or later. Treat this as a reproducibility check. The original Node 24 run supplies the supported-runtime evidence. The second run did not exercise the Engineering discovery link.
