-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 05-12-2026 a las 03:45:01
-- Versión del servidor: 10.11.19-MariaDB
-- Versión de PHP: 8.5.13

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `hamnurguesas`
--
CREATE DATABASE  IF NOT EXISTS `hamnurguesas` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */;
USE `hamnurguesas`;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `arma_entrega`
--

CREATE TABLE `arma_entrega` (
  `id_arma_entrega` int(11) NOT NULL,
  `dni_empleado` int(8) NOT NULL,
  `fecha_hora` datetime DEFAULT NULL,
  `id_pedido` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `arma_entrega`
--

INSERT INTO `arma_entrega` (`id_arma_entrega`, `dni_empleado`, `fecha_hora`, `id_pedido`) VALUES
(101, 11111111, '2026-10-23 12:45:00', 1001),
(102, 11111111, '2026-10-23 14:00:00', 1002),
(103, 22222222, '2026-10-23 15:10:00', 1003);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categorias`
--

CREATE TABLE `categorias` (
  `id_categoria` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `descripcion` varchar(255) NOT NULL,
  `tipo_menu` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `categorias`
--

INSERT INTO `categorias` (`id_categoria`, `nombre`, `descripcion`, `tipo_menu`) VALUES
(1, 'Hamburguesas', 'Hamburguesas de carne vacuna y pollo con ingredientes frescos', 'Normal'),
(2, 'Bebidas', 'Gaseosas, aguas y jugos naturales', 'Normal'),
(3, 'Acompañamientos', 'Papas fritas, aros de cebolla y nuggests', 'Normal'),
(4, 'Pizzas', 'Pizza con diferentes ingredientes', 'Normal'),
(5, 'Bebidas', 'Gaseosas, aguas y jugos naturales', 'Diabetico'),
(6, 'Hamburguesas', 'Hamburguesas de carne vacuna y pollo con ingredientes frescos', 'Junior'),
(7, 'Pizzas', 'Pizza con diferentes ingredientes', 'SINTACC');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `clientes`
--

CREATE TABLE `clientes` (
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `apellido` varchar(100) NOT NULL,
  `telefono` varchar(30) DEFAULT NULL,
  `piso_dpto` varchar(50) DEFAULT NULL,
  `barrio_zona` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `clientes`
--

INSERT INTO `clientes` (`email`, `password`, `nombre`, `apellido`, `telefono`, `piso_dpto`, `barrio_zona`) VALUES
('agomez@obralapiedad.com.ar', '123', 'Albano', 'Monduzzi', '123', '', ''),
('roberto@mail.com', '1234', 'Roberto', 'Fernández', '2914455667', 'Piso 3 Dpto B', 'Centro');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cocina`
--

CREATE TABLE `cocina` (
  `dni_empleado` int(8) NOT NULL,
  `fecha_vto_cm` date DEFAULT NULL,
  `id_producto` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `cocina`
--

INSERT INTO `cocina` (`dni_empleado`, `fecha_vto_cm`, `id_producto`) VALUES
(11111111, '2026-12-01', 501),
(22222222, '2027-05-15', 502),
(33333333, '2028-01-10', 503);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `despacho`
--

CREATE TABLE `despacho` (
  `dni_empleado` int(8) NOT NULL,
  `fecha_hora` date DEFAULT NULL,
  `id_producto` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `despacho`
--

INSERT INTO `despacho` (`dni_empleado`, `fecha_hora`, `id_producto`) VALUES
(11111111, '2026-10-20', 501),
(22222222, '2026-10-21', 502),
(33333333, '2026-10-22', 503);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `detalla`
--

CREATE TABLE `detalla` (
  `id_detalle` int(11) NOT NULL,
  `id_pedido` int(11) NOT NULL,
  `id_producto` int(11) NOT NULL,
  `cantidad` int(11) NOT NULL,
  `precio_unitario` decimal(12,2) NOT NULL,
  `aclaraciones_item` varchar(255) DEFAULT NULL,
  `subtotal_linea` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `detalla`
--

INSERT INTO `detalla` (`id_detalle`, `id_pedido`, `id_producto`, `cantidad`, `precio_unitario`, `aclaraciones_item`, `subtotal_linea`) VALUES
(1, 1001, 501, 1, 6500.00, 'Sin aderezos', 6500.00),
(2, 1001, 502, 1, 2000.00, 'Fría', 2000.00),
(3, 1002, 503, 2, 2200.00, 'Con bastante sal', 4400.00),
(4, 1004, 504, 1, 9000.00, '', 9000.00),
(5, 1004, 502, 1, 2000.00, '', 2000.00),
(6, 1004, 503, 1, 2200.00, '', 2200.00),
(7, 1005, 502, 1, 2000.00, '', 2000.00),
(8, 1005, 501, 1, 6500.00, '', 6500.00),
(9, 1005, 505, 1, 2000.00, '', 2000.00),
(10, 1005, 506, 1, 5000.00, '', 5000.00),
(11, 1005, 503, 1, 2200.00, '', 2200.00),
(12, 1005, 507, 1, 8000.00, '', 8000.00),
(13, 1006, 501, 2, 6500.00, '', 13000.00),
(14, 1006, 502, 2, 2000.00, '', 4000.00),
(15, 1007, 502, 4, 2000.00, '', 8000.00),
(16, 1008, 503, 1, 2200.00, '', 2200.00),
(17, 1009, 503, 1, 2200.00, '', 2200.00),
(18, 1010, 503, 1, 2200.00, '', 2200.00),
(19, 1011, 503, 1, 2200.00, '', 2200.00),
(20, 1012, 503, 1, 2200.00, '', 2200.00);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `empleado`
--

CREATE TABLE `empleado` (
  `dni_empleado` int(8) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `apellido` varchar(100) NOT NULL,
  `rol` varchar(80) NOT NULL,
  `email` varchar(30) DEFAULT NULL,
  `horario` time DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `empleado`
--

INSERT INTO `empleado` (`dni_empleado`, `nombre`, `apellido`, `rol`, `email`, `horario`) VALUES
(11111111, 'Carlos', 'Gómez', 'Cajero', 'carlos.gomez@email.com', '08:00:00'),
(22222222, 'María', 'López', 'Cocinero', 'maria.lopez@email.com', '12:00:00'),
(33333333, 'Juan', 'Pérez', 'Repartidor', 'juan.perez@email.com', '18:00:00');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `entregan`
--

CREATE TABLE `entregan` (
  `dni_empleado` int(8) NOT NULL,
  `id_entregan` int(20) NOT NULL,
  `fecha_hora` datetime DEFAULT NULL,
  `id_pedido` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `entregan`
--

INSERT INTO `entregan` (`dni_empleado`, `id_entregan`, `fecha_hora`, `id_pedido`) VALUES
(33333333, 1, '2026-10-23 13:00:00', 1001),
(33333333, 2, '2026-10-23 14:15:00', 1001),
(11111111, 3, '2026-10-23 15:30:00', 1001);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pedidos`
--

CREATE TABLE `pedidos` (
  `id_pedido` int(11) NOT NULL,
  `dni_empleado` int(8) NOT NULL,
  `estado` varchar(25) NOT NULL,
  `modalidad` varchar(30) NOT NULL,
  `fecha_hora_ingreso` datetime NOT NULL,
  `subtotal` decimal(12,2) NOT NULL,
  `total` decimal(12,2) NOT NULL,
  `propina_monto` decimal(12,2) DEFAULT NULL,
  `monto_pago_efectivo` decimal(12,2) DEFAULT NULL,
  `vuelto_calculado` decimal(12,2) DEFAULT NULL,
  `notas_cocina` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `pedidos`
--

INSERT INTO `pedidos` (`id_pedido`, `dni_empleado`, `estado`, `modalidad`, `fecha_hora_ingreso`, `subtotal`, `total`, `propina_monto`, `monto_pago_efectivo`, `vuelto_calculado`, `notas_cocina`) VALUES
(1001, 11111111, 'Entregado', 'Delivery', '2026-10-23 12:30:00', 8500.00, 9000.00, 500.00, 10000.00, 1000.00, 'Sin cebolla'),
(1002, 11111111, 'En Preparacion', 'Take Away', '2026-10-23 13:45:00', 4200.00, 4200.00, 0.00, 5000.00, 800.00, 'Extra queso'),
(1003, 22222222, 'Pendiente', 'Local', '2026-10-23 15:00:00', 6100.00, 6100.00, 300.00, 6100.00, 0.00, 'Papas bien cocidas'),
(1004, 11111111, 'Pendiente', 'Delivery', '2026-11-30 08:28:11', 13200.00, 13200.00, 0.00, 13200.00, 0.00, 'test'),
(1005, 11111111, 'Pendiente', 'Take Away', '2026-11-30 08:29:46', 25700.00, 25700.00, 0.00, 25700.00, 0.00, 'test'),
(1006, 11111111, 'Pendiente', 'Delivery', '2026-11-30 09:12:21', 17000.00, 17000.00, 0.00, 17000.00, 0.00, 'fgfgcd'),
(1007, 11111111, 'Pendiente', 'Delivery', '2026-11-30 21:37:11', 8000.00, 8000.00, 0.00, 8000.00, 0.00, ''),
(1008, 11111111, 'Pendiente', 'Take Away', '2026-11-30 21:38:15', 2200.00, 12200.00, 10000.00, 12200.00, 0.00, ''),
(1009, 11111111, 'Pendiente', 'Take Away', '2026-11-30 21:44:33', 2200.00, 2200.00, 0.00, 2200.00, 0.00, ''),
(1010, 11111111, 'Pendiente', 'Take Away', '2026-11-30 22:43:55', 2200.00, 2200.00, 0.00, 2200.00, 0.00, ''),
(1011, 11111111, 'Pendiente', 'Take Away', '2026-11-30 22:44:07', 2200.00, 2530.00, 330.00, 2530.00, 0.00, ''),
(1012, 11111111, 'Pendiente', 'Take Away', '2026-12-04 23:41:55', 2200.00, 2200.00, 0.00, 2200.00, 0.00, '');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `preparan`
--

CREATE TABLE `preparan` (
  `id_preparan` int(11) NOT NULL,
  `dni_empleado` int(8) NOT NULL,
  `fecha_hora` datetime DEFAULT NULL,
  `id_producto` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `preparan`
--

INSERT INTO `preparan` (`id_preparan`, `dni_empleado`, `fecha_hora`, `id_producto`) VALUES
(201, 22222222, '2026-10-23 12:30:00', 501),
(202, 22222222, '2026-10-23 13:45:00', 502),
(203, 22222222, '2026-10-23 15:00:00', 503);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `productos`
--

CREATE TABLE `productos` (
  `id_producto` int(11) NOT NULL,
  `id_categoria` int(11) NOT NULL,
  `id_preparan` int(11) NOT NULL,
  `nmombre` varchar(150) NOT NULL,
  `descripcion_corta` varchar(255) DEFAULT NULL,
  `descripcion_detallada` text DEFAULT NULL,
  `imagen_url` varchar(500) DEFAULT NULL,
  `precio_actual` decimal(12,2) NOT NULL,
  `pausa` tinyint(1) DEFAULT NULL,
  `cantidad_disponible` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `productos`
--

INSERT INTO `productos` (`id_producto`, `id_categoria`, `id_preparan`, `nmombre`, `descripcion_corta`, `descripcion_detallada`, `imagen_url`, `precio_actual`, `pausa`, `cantidad_disponible`) VALUES
(501, 1, 201, 'Hamburguesa Doble Queso', 'Doble carne con mucho cheddar', 'Medallón doble de carne de 120g, doble queso cheddar y salsa especial', 'img1', 6500.00, 0, 50),
(502, 2, 202, 'Gaseosa Cola 500ml', 'Bebida refrescante', 'Botella individual de gaseosa sabor cola', 'img2', 2000.00, 0, 100),
(503, 3, 203, 'Papas Fritas Medianas', 'Papas bastón crujientes', 'Porción mediana de papas fritas con sal fina', 'img3', 2200.00, 0, 40),
(504, 4, 201, 'Pizza clasica', 'Pizza de jamon y queso', 'Pizza con mucho jamon y queso mozarella', 'iimg4', 9000.00, 0, 63),
(505, 5, 202, 'Gaseosa sin azucar de limon 500ml', 'Bebida refrescante', 'Botella individual de gaseosa sabor limon sin azucar', 'img5', 2000.00, 0, 54),
(506, 6, 203, 'Hamburguesa JR', 'Carne con jamon y queso', 'Medallon de carne 120g, con jamon y queso', 'img6', 5000.00, 0, 54),
(507, 7, 202, 'Pizza SIN TACC', 'Pizza de jamon y queso', 'Pizza hecha con masa sin tacc, apta para celiacos', 'img7', 8000.00, 0, 85);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `realiza`
--

CREATE TABLE `realiza` (
  `id_realiza` int(11) NOT NULL,
  `email` varchar(100) NOT NULL,
  `id_pedido` int(11) NOT NULL,
  `entrecalles_aclaraciones` varchar(100) DEFAULT NULL,
  `direccion_calle_numero` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `realiza`
--

INSERT INTO `realiza` (`id_realiza`, `email`, `id_pedido`, `entrecalles_aclaraciones`, `direccion_calle_numero`) VALUES
(1, 'roberto@mail.com', 1001, 'Entre San Martín y Belgrano', 'Av. Corrientes 1234'),
(2, 'roberto@mail.com', 1002, 'Timbre 2B', 'Calle Mitre 567'),
(3, 'roberto@mail.com', 1003, 'Portón blanco', 'Av. Cabildo 890'),
(4, 'agomez@obralapiedad.com.ar', 1012, '', 'Retira en local');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `repartidores`
--

CREATE TABLE `repartidores` (
  `dni_empleado` int(8) NOT NULL,
  `vehiculo` varchar(80) NOT NULL,
  `activo` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `repartidores`
--

INSERT INTO `repartidores` (`dni_empleado`, `vehiculo`, `activo`) VALUES
(33333333, 'Moto Honda Wave 110', 1),
(11111111, 'Bicicleta Rodado 29', 0),
(22222222, 'Auto Fiat Uno', 1);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `arma_entrega`
--
ALTER TABLE `arma_entrega`
  ADD PRIMARY KEY (`id_arma_entrega`),
  ADD KEY `dni_empleado` (`dni_empleado`),
  ADD KEY `a` (`id_pedido`);

--
-- Indices de la tabla `categorias`
--
ALTER TABLE `categorias`
  ADD PRIMARY KEY (`id_categoria`);

--
-- Indices de la tabla `clientes`
--
ALTER TABLE `clientes`
  ADD PRIMARY KEY (`email`);

--
-- Indices de la tabla `cocina`
--
ALTER TABLE `cocina`
  ADD KEY `dni_empleado` (`dni_empleado`),
  ADD KEY `cocina_ibfk_2` (`id_producto`);

--
-- Indices de la tabla `despacho`
--
ALTER TABLE `despacho`
  ADD KEY `dni_empleado` (`dni_empleado`),
  ADD KEY `F` (`id_producto`);

--
-- Indices de la tabla `detalla`
--
ALTER TABLE `detalla`
  ADD PRIMARY KEY (`id_detalle`),
  ADD KEY `id_pedido` (`id_pedido`),
  ADD KEY `id_producto` (`id_producto`);

--
-- Indices de la tabla `empleado`
--
ALTER TABLE `empleado`
  ADD PRIMARY KEY (`dni_empleado`);

--
-- Indices de la tabla `entregan`
--
ALTER TABLE `entregan`
  ADD PRIMARY KEY (`id_entregan`),
  ADD KEY `dni_empleado` (`dni_empleado`),
  ADD KEY `E` (`id_pedido`);

--
-- Indices de la tabla `pedidos`
--
ALTER TABLE `pedidos`
  ADD PRIMARY KEY (`id_pedido`),
  ADD KEY `dni_empleado` (`dni_empleado`);

--
-- Indices de la tabla `preparan`
--
ALTER TABLE `preparan`
  ADD PRIMARY KEY (`id_preparan`),
  ADD KEY `dni_empleado` (`dni_empleado`),
  ADD KEY `V` (`id_producto`);

--
-- Indices de la tabla `productos`
--
ALTER TABLE `productos`
  ADD PRIMARY KEY (`id_producto`),
  ADD KEY `id_categoria` (`id_categoria`),
  ADD KEY `id_preparan` (`id_preparan`);

--
-- Indices de la tabla `realiza`
--
ALTER TABLE `realiza`
  ADD PRIMARY KEY (`id_realiza`),
  ADD KEY `email` (`email`),
  ADD KEY `id_pedido` (`id_pedido`);

--
-- Indices de la tabla `repartidores`
--
ALTER TABLE `repartidores`
  ADD KEY `dni_empleado` (`dni_empleado`);

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `arma_entrega`
--
ALTER TABLE `arma_entrega`
  ADD CONSTRAINT `arma_entrega_ibfk_1` FOREIGN KEY (`dni_empleado`) REFERENCES `empleado` (`dni_empleado`),
  ADD CONSTRAINT `fk_arma_entrega_pedido` FOREIGN KEY (`id_pedido`) REFERENCES `pedidos` (`id_pedido`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Filtros para la tabla `cocina`
--
ALTER TABLE `cocina`
  ADD CONSTRAINT `cocina_ibfk_1` FOREIGN KEY (`dni_empleado`) REFERENCES `empleado` (`dni_empleado`),
  ADD CONSTRAINT `cocina_ibfk_2` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`);

--
-- Filtros para la tabla `despacho`
--
ALTER TABLE `despacho`
  ADD CONSTRAINT `despacho_ibfk_1` FOREIGN KEY (`dni_empleado`) REFERENCES `empleado` (`dni_empleado`),
  ADD CONSTRAINT `fk_despacho_producto` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Filtros para la tabla `detalla`
--
ALTER TABLE `detalla`
  ADD CONSTRAINT `detalla_ibfk_1` FOREIGN KEY (`id_pedido`) REFERENCES `pedidos` (`id_pedido`),
  ADD CONSTRAINT `detalla_ibfk_2` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`);

--
-- Filtros para la tabla `entregan`
--
ALTER TABLE `entregan`
  ADD CONSTRAINT `entregan_ibfk_1` FOREIGN KEY (`dni_empleado`) REFERENCES `empleado` (`dni_empleado`),
  ADD CONSTRAINT `fk_entregan_pedido` FOREIGN KEY (`id_pedido`) REFERENCES `pedidos` (`id_pedido`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Filtros para la tabla `pedidos`
--
ALTER TABLE `pedidos`
  ADD CONSTRAINT `pedidos_ibfk_1` FOREIGN KEY (`dni_empleado`) REFERENCES `empleado` (`dni_empleado`);

--
-- Filtros para la tabla `preparan`
--
ALTER TABLE `preparan`
  ADD CONSTRAINT `id_producto` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `preparan_ibfk_1` FOREIGN KEY (`dni_empleado`) REFERENCES `empleado` (`dni_empleado`);

--
-- Filtros para la tabla `productos`
--
ALTER TABLE `productos`
  ADD CONSTRAINT `productos_ibfk_1` FOREIGN KEY (`id_categoria`) REFERENCES `categorias` (`id_categoria`),
  ADD CONSTRAINT `productos_ibfk_3` FOREIGN KEY (`id_preparan`) REFERENCES `preparan` (`id_preparan`);

--
-- Filtros para la tabla `realiza`
--
ALTER TABLE `realiza`
  ADD CONSTRAINT `realiza_ibfk_1` FOREIGN KEY (`email`) REFERENCES `clientes` (`email`),
  ADD CONSTRAINT `realiza_ibfk_2` FOREIGN KEY (`id_pedido`) REFERENCES `pedidos` (`id_pedido`);

--
-- Filtros para la tabla `repartidores`
--
ALTER TABLE `repartidores`
  ADD CONSTRAINT `repartidores_ibfk_1` FOREIGN KEY (`dni_empleado`) REFERENCES `empleado` (`dni_empleado`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
