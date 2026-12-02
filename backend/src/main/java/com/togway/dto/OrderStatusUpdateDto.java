package com.togway.dto;

import jakarta.validation.constraints.NotBlank;

public class OrderStatusUpdateDto {

    @NotBlank(message = "Order status is required")
    private String status;

    private String note;

    public OrderStatusUpdateDto() {}

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
}
