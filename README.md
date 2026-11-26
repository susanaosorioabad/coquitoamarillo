
# idea 1
Las clases 'carrito' y 'pedido' son unidas por una dependencia y no por asociación; es decir el carrito genera el pedido, pero no lo contiene. Entonces el carrito cambia mientras el cliente suma, resta o quita productos y el pedido se crea solo al confirmar el carrito. Lo que nos lleva a que si el admin cambia el precio los pedidos no cambian, pero su precio si.

# idea 2
Las clases 'carrito','pedido' y 'administrador' son dependientes de almacenamiento que es una instancia única, por lo tanto es la única parte del codigo que cuenta con 'localStorage' y pasa por 'get(k,d)','set(k, v)','del(k)' y sus claves se almacenan en KEYS. Si un día los pedidos y los precios deben guardarse en un servidor, solo hay que cambiar esta clase y el resto del código queda igual.

# idea 3
La clase 'administrador' cuenta 'prices' y 'producto' que tienen el método 'priceOf()' que no establece un precio fijo. Se cambian los precios sin cambiar el catálogo.
