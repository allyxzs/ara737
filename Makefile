.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara737 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara737 demo

grafico:
	./bin/ara737 grafico > assets/grafico.svg

serve:
	./bin/ara737 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara737 grafico > /tmp/ara737-grafico-check.svg
	diff assets/grafico.svg /tmp/ara737-grafico-check.svg
	./bin/ara737 demo > /dev/null
	./bin/ara737 comparar exemplo/saidas.json > /dev/null

clean:
	rm -rf node_modules dist
