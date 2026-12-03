# Independence expectation: Requirements

Each Requirement names, in brackets, the Intents it serves.

## Functional

- **core/F161** [core/I60]: CASE states the independence expectation. A product depends on no other KAAL product, except Foundation and Hosting, whether as a dependency, a development dependency, an import or a runtime call. Other products may depend on Foundation and Hosting, and Foundation may depend on Hosting. Third-party dependencies are allowed, subject to their licensing being stated. A hard dependency that is not declared, found by use rather than by manifest, is a violation. A fact that cannot be established is UNKNOWN, never PASS.
- **core/F162** [core/I60]: CASE states the documentation expectation. A product may use KAAL terminology and semantics. Its own documents describe the optional complementary value it gives when several KAAL products are installed, how to use that value, and how to run it standalone. No expectation forbids a word, a path or a repository name.

## Non-functional

- **core/N38** [core/I60]: The expectation is one text, the same for every product, applied by capabilities without depending on Core. Core defines it and judges conformance from supplied facts; it reads no repository and runs nothing.
