# Independence expectation: Requirements

Each Requirement names, in brackets, the Intents it serves.

## Functional

- **core/F161** [core/I60]: CASE states the independence expectation. A product has no hard dependency on another KAAL product, except Foundation and Hosting, whether as a dependency, a development dependency, an import or a runtime call. Other products may depend on Foundation and Hosting, and Foundation may depend on Hosting. Foundation and Hosting are utilized where applicable: functionality they supply is reused and not reimplemented. Optional utilization of other KAAL products, including an optional runtime call that the product survives without, is not a hard dependency, and standalone operation must remain possible. Third-party dependencies are allowed when their licensing is acceptable under the applicable policy, which is supplied, not merely stated. A hard dependency that is not declared, found by use, is a violation. A fact that cannot be established is UNKNOWN, never PASS.
- **core/F162** [core/I60]: CASE states the documentation expectation. A product may use KAAL terminology and semantics. Its own documents, and its Skill, which is where an agent discovers it, describe the optional complementary value it gives when several KAAL products are installed, how to use that value, and how to run it standalone, so each is discoverable through the product's Skill. No expectation forbids a word, a path or a repository name.

## Non-functional

- **core/N38** [core/I60]: The expectation is one text, the same for every product, applied by capabilities without depending on Core. Core defines it and judges conformance from supplied facts; it reads no repository and runs nothing.
