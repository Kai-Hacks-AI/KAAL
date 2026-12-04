# G2 - Pack consumes dist

**Current:** Pack reads the receipt and sibling `content/`. It already checks archive paths and bytes.

**Target:** Pack consumes the verified `dist/` from Pick.

**RED case T2:** Pack from T1's output. Expect exit zero, one tarball matching the receipt's paths and bytes, and a report recording its integrity and separate fields for the installed PACKAGES package version and tarball integrity. Assert the version against the installed package manifest and the integrity against the exact tool tarball used for installation. Install that tarball offline and invoke the fixture's declared executable successfully.

**Trial needs:** B1.
