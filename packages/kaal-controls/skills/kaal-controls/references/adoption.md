# Adopting a ratchet or a control

Adoption is explicit. A ratchet or a control is adopted by a change that says so, and the library judges it. Nothing is borrowed: no reference is taken from another branch, from the change under review or from a guess.

## The reference

`chooseReference({ base })` tells what to compare against. If the base holds a list, even an empty one, that list is the reference. If the base holds none, the adoption rule applies and there is nothing to compare. If the base cannot be read, the answer is UNKNOWN. Take the base's state as Git data from the base itself.

## The census

Before adopting, count what exists against what you declare. Scan every place the thing can live: the base and every open line of work. Give `judgeCensus({ declared, scans })` the declared names and one scan for each place, with the names found there and the paths you could not read.

It answers in three lists:

- `missing` and `stale`: something that exists and is not declared, or something declared that is found nowhere. Either one is a failure; fix the list.
- `unknown`: a place that could not be read, or paths that were skipped. UNKNOWN is never clean: say what was skipped, widen the scan, or accept the gap in words.
- `review`: names that look alike once case and separators are ignored. The library does not decide these. Read each pair and say whether they are one thing or two.

The census proves the declared list against the scans you supplied, nothing more. That the scans cover every place the thing can live is yours to establish and write down before you rely on it: a place left out is invisible to the count. If you cannot say the population is complete, say so and treat the census as partial.

Run the census again whenever another line of work joins, because it can add names the first count did not see.

## What is yours

Choosing the places to scan, the stable names, writing the declared list and the evidence for each decision stay with the adopter.
