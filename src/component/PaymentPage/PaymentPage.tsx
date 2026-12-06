import React, { useEffect, useMemo, useState } from "react";
import "./PaymentPage.css";
import Navbar from "../Navbar/Navbar";
import { type CartItem, saveCart } from "../../cart";
import { http } from "../../api/http";

type Customer = {
