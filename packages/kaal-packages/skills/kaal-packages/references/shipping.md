# Ship

1. Identify the exact artifact from a successful Pack and verify it against the recorded integrity. Carry forward its package name, version and tarball.
2. Check that release authorization covers this artifact and destination. In KAAL, Release Management authorizes delivery.
3. Identify the consumer root and confirm the intended destination and access.
4. Check the protections the consumer requires and gather evidence they are in force.
5. Choose the delivery mechanism configured by the consumer.

Proceed only when the artifact is verified, delivery is authorized, the destination and delivery mechanism are confirmed, and the consumer’s required protections are confirmed. Otherwise, stop and report what is missing or what failed.

Use [npmjs publishing](shipping-npmjs.md) for registry delivery and [GitHub release protection](shipping-github.md) when the consumer uses GitHub for protected tags. Use both when both apply. The consumer supplies its destinations, permissions, and repository settings.
