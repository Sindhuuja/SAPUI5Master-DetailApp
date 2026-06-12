sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/m/MessageToast",
    "sap/ui/model/FilterOperator"
], function (Controller, JSONModel, Filter, MessageToast, FilterOperator) {
    "use strict";

    return Controller.extend("com.fiori.zmasterdetailapplication.controller.Master", {

        onInit: function () {

            this.getView().setModel(new JSONModel(), "selected");
            this.getView().setModel(new JSONModel(), "items");
            this.getView().setModel(new JSONModel(), "orders");

            var oModel = this.getOwnerComponent().getModel();
            var that = this;

            oModel.read("/SalesDataSet", {
                success: function (oData) {

                    // Sort Header Orders
                    oData.results.sort(function (a, b) {
                        var nA = parseInt(a.OrderNo.replace(/\D/g, ""), 10);
                        var nB = parseInt(b.OrderNo.replace(/\D/g, ""), 10);

                        return nA - nB; 
                    });

                    that.getView().getModel("orders").setData(oData.results);
                    var oList = that.byId("idOrderList");
                    setTimeout(function () {
                        var aItems = oList.getItems();

                        if (aItems.length > 0) {
                            oList.setSelectedItem(aItems[0]);
                            that.onSelectOrder({
                                getParameter: function (sName) {
                                    if (sName === "listItem") {
                                        return aItems[0];
                                    }
                                }
                            });
                        }
                    }, 200);

                },
                error: function () {
                    sap.m.MessageToast.show("Failed to load Sales Orders");
                }
            });
        },

        //SEARCH
        onSearch: function (oEvent) {
            const sQuery = oEvent.getParameter("newValue").trim();

            const sfilter = new Filter("OrderNo", FilterOperator.Contains, sQuery);
            this.byId("idOrderList").getBinding("items").filter(sfilter);

        },

        // DEFAULT + SELECTION FIXED
        onSelectOrder: function (oEvent) {
            var oItem = oEvent.getParameter("listItem");
            if (!oItem) {
                return;
            }
            var oData = oItem.getBindingContext("orders").getObject();
            this.getView().getModel("selected").setData(oData);

            var oModel = this.getOwnerComponent().getModel();
            var that = this;

            oModel.read(
                "/SalesDataSet('" + oData.OrderNo + "')/SalesOrder",
                {
                    success: function (oResponse) {
                        if (oResponse && oResponse.results) {
                            that.getView().getModel("items").setData(oResponse);
                        } else {
                            that.getView().getModel("items").setData({ results: [] });
                        }
                    },

                    error: function () {
                        sap.m.MessageToast.show("Item load failed");
                    }
                });
        },
        onSearchItem: function (oEvent) {
            var sValue = oEvent.getParameter("newValue");
            var oBinding = this.byId("idItemTable").getBinding("items");
            var aFilters = [];
            if (sValue) {
                aFilters.push(
                    new Filter({
                        filters: [
                            // new Filter("ItemNo", FilterOperator.Contains, sValue),
                            new Filter("Quantity", FilterOperator.Contains, sValue)
                        ],
                        and: false
                    })
                );
            }
            oBinding.filter(aFilters);
        },
        onRequestQuantity: function () {
            var oTable = this.byId("idItemTable");
            var aSelectedItems = oTable.getSelectedItems();

            if (aSelectedItems.length === 0) {
                MessageToast.show("Please select at least one item");
                return;
            }
            var aSelectedData = [];
            aSelectedItems.forEach(function (oItem) {
                aSelectedData.push(oItem.getBindingContext("items").getObject());
            });

            this.getView().setModel(new JSONModel(aSelectedData), "selectedItems");
            this.byId("SplitApp").toDetail(this.byId("requestPage"));
        },
        onExport: function () {
            var aItems = this.getView().getModel("items").getData();
            MessageToast.show(aItems.length + " Items Ready For Export");
        },
        onBackToOrderDetails: function () {
            this.byId("SplitApp").backDetail();
        }
    });
});