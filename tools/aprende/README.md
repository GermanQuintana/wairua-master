# Generador de las páginas de Aprende

Las cinco páginas de `aprende/` comparten cabecera, barra de temas, pie e iconos. Se generan con estos scripts para no repetir cambios a mano.

```
cd tools/aprende
python3 ia.py && python3 genetica.py && python3 bio.py && python3 precision.py && python3 hub.py
```

- `shell.py`: cabecera, iconos, pie, portada del tema y píldoras comunes.
- `ia.py`, `genetica.py`, `bio.py`, `precision.py`, `hub.py`: contenido de cada página.
- `*_block.py`: bloques largos (red neuronal, bases, nanoporo).

Si editas una página HTML directamente, ten en cuenta que se sobrescribe al volver a generar.
