# G2 - Pack consumes dist

**Current:** Pack reads the receipt and sibling `content/`. It already checks archive paths and bytes.

**Target:** Pack consumes the verified `dist/` from Pick.

**RED case T2:** Pack from T1's output. Expect exit zero, one tarball matching the receipt's paths and bytes, and a report recording its integrity and the integrity of the installed PACKAGES tarball. Install that tarball offline and invoke the fixture's declared executable successfully.

**Trial needs:** B1.
