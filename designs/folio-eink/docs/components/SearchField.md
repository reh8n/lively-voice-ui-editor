# SearchField

A search line with a pen-drawn magnifier; results ink in below, with the match highlighted.

- Field: the TextField underline treatment with a 18px outline magnifier at stroke-pen. Placeholder says what is searched ("Search your notebooks").
- Results: each a row with a folio-style location ("Ch. III · P. 044") above the serif snippet, separated by hairlines. The match is marked with `fo-mark` (highlight wash).
- Results arrive with `fo-reveal`, staggered 60ms. Empty: an italic ink-500 line, "Nothing on these pages yet."
- Choosing a result jumps the Reader with a full e-ink refresh.

The consumer provides the search, results and navigation.
