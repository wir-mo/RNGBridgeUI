<template>
    <v-app>
        <v-app-bar color="primary">
            <div class="d-flex align-center">
                <v-btn
                    class="ma-2"
                    icon
                    color="secondary"
                    href="https://github.com/enwi/RNGBridgeDoc"
                    target="_blank"
                >
                    <v-icon color="white" size="large">{{ mdiGithub }}</v-icon>
                </v-btn>
            </div>

            <v-toolbar-title class="text-center">{{ config.dev.name }}</v-toolbar-title>

            <v-btn
                v-if="!displaySettings"
                icon
                color="secondary"
                @click="displaySettings = true"
            >
                <v-icon color="white" size="large">{{ mdiCog }}</v-icon>
            </v-btn>
            <v-btn
                v-else
                icon
                color="secondary"
                @click="displaySettings = false"
            >
                <v-icon color="white" size="large">{{ mdiHome }}</v-icon>
            </v-btn>
        </v-app-bar>

        <v-main>
            <v-container>
                <v-banner lines="one">
                    <template #prepend>
                        <v-icon :color="info_panel.color" size="36">
                            {{ info_panel.icon }}
                        </v-icon>
                    </template>
                    <v-banner-text>{{ info_panel.message }}</v-banner-text>
                </v-banner>

                <v-banner v-if="status.ota.status" lines="one">
                    <template #prepend>
                        <v-icon color="primary" size="36">
                            {{ mdiDownload }}
                        </v-icon>
                    </template>
                    <v-banner-text>Update available (V{{ status.ota.status }})</v-banner-text>
                    <template v-slot:actions>
                        <v-btn
                            color="primary"
                            variant="text"
                            @click="show_update"
                        >
                            Show
                        </v-btn>
                    </template>
                </v-banner>

                <v-dialog
                    transition="dialog-bottom-transition"
                    v-model="m_dialog.show"
                    max-width="600"
                >
                    <template #default>
                        <v-card>
                            <v-toolbar
                                color="primary"
                                :title="m_dialog.headline"
                            ></v-toolbar>
                            <v-card-text>
                                <div class="text-h6 pa-12">
                                    {{ m_dialog.message }}
                                </div>
                            </v-card-text>
                            <v-card-actions class="justify-end">
                                <v-btn variant="text" @click="m_dialog.show = false"
                                    >Close</v-btn
                                >
                            </v-card-actions>
                        </v-card>
                    </template>
                </v-dialog>

                <v-container>
                    <template v-if="!displaySettings">
                        <v-row>
                            <v-col v-if="isDetecting" cols="12">
                                <v-card
                                    title="Looking for a device…"
                                    loading="primary"
                                >
                                    <v-card-text>
                                        Connect your device to RNGBridge. It
                                        restarts once the device was found. If
                                        this takes longer than a minute, check
                                        the wiring or select the device type in
                                        the settings.
                                    </v-card-text>
                                </v-card>
                            </v-col>
                            <v-col v-if="isControllerDevice || isInverterDevice" cols="12" sm="6" md="4">
                                <v-card>
                                    <v-card-title class="d-flex align-center">
                                        <v-icon
                                            :color="battery_color"
                                            size="24"
                                        >
                                            {{ battery_icon }}
                                        </v-icon>
                                        <v-toolbar-title class="text-h6 pl-3">
                                            Battery
                                        </v-toolbar-title>
                                    </v-card-title>
                                    <v-list>
                                        <v-list-item>
                                            <span
                                                >Capacity:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{ status.b.charge }} %
                                            </span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span
                                                >Voltage:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{
                                                    status.b.voltage.toFixed(2)
                                                }}
                                                V
                                            </span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span
                                                >Current:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{
                                                    status.b.current.toFixed(2)
                                                }}
                                                A
                                            </span>
                                        </v-list-item>
                                        <v-list-item v-if="isControllerDevice">
                                            <span
                                                >Temperature:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{ status.b.temperature }} °C
                                            </span>
                                        </v-list-item>
                                    </v-list>
                                </v-card>
                            </v-col>
                            <v-col v-if="isControllerDevice" cols="12" sm="6" md="4">
                                <v-card>
                                    <v-card-title class="d-flex align-center">
                                        <!-- <v-btn icon :color="status.o.l ? 'green' : 'red'"> -->
                                        <v-btn
                                            icon
                                            variant="text"
                                            size="32"
                                            class="ml-n1"
                                            @click="
                                                toggle_out('load', !status.o.l)
                                            "
                                        >
                                            <v-icon size="24">
                                                {{
                                                    status.o.l
                                                        ? mdiPowerPlug
                                                        : mdiPowerPlugOff
                                                }}
                                            </v-icon>
                                        </v-btn>
                                        <v-toolbar-title class="text-h6 pl-2">
                                            Load
                                        </v-toolbar-title>
                                    </v-card-title>
                                    <v-list>
                                        <v-list-item>
                                            <span
                                                >Voltage:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{
                                                    status.l.voltage.toFixed(2)
                                                }}
                                                V
                                            </span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span
                                                >Current:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{
                                                    status.l.current.toFixed(2)
                                                }}
                                                A
                                            </span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span
                                                >Power:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{
                                                    (
                                                        status.l.voltage *
                                                        status.l.current
                                                    ).toFixed(2)
                                                }}
                                                W
                                            </span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span
                                                >Enabled:</span>
                                            <span class="ml-auto">
                                                <v-switch
                                                    color="accent"
                                                    v-model="status.o.l"
                                                    @update:model-value="
                                                        toggle_out(
                                                            'load',
                                                            $event
                                                        )
                                                    "
                                                    hide-details
                                                ></v-switch>
                                            </span>
                                        </v-list-item>
                                    </v-list>
                                </v-card>
                            </v-col>
                            <v-col v-if="isControllerDevice || isInverterDevice" cols="12" sm="6" md="4">
                                <v-card>
                                    <v-card-title class="d-flex align-center">
                                        <v-icon size="24">
                                            {{ mdiSolarPanel }}
                                        </v-icon>
                                        <v-toolbar-title class="text-h6 pl-3">
                                            Panel
                                        </v-toolbar-title>
                                    </v-card-title>
                                    <v-list>
                                        <v-list-item>
                                            <span
                                                >Voltage:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{
                                                    status.p.voltage.toFixed(2)
                                                }}
                                                V
                                            </span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span
                                                >Current:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{
                                                    status.p.current.toFixed(2)
                                                }}
                                                A
                                            </span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span
                                                >Power:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{
                                                    (
                                                        status.p.voltage *
                                                        status.p.current
                                                    ).toFixed(2)
                                                }}
                                                W
                                            </span>
                                        </v-list-item>
                                    </v-list>
                                </v-card>
                            </v-col>
                            <v-col v-if="isInverterDevice" cols="12" sm="6" md="4">
                                <v-card>
                                    <v-card-title class="d-flex align-center">
                                        <v-icon size="24">{{ mdiTransmissionTower }}</v-icon>
                                        <v-toolbar-title class="text-h6 pl-3">
                                            AC input
                                        </v-toolbar-title>
                                    </v-card-title>
                                    <v-list>
                                        <v-list-item>
                                            <span>Voltage:</span>
                                            <span>{{ formatNumber(status.i.ivo, 1) }} V</span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span>Current:</span>
                                            <span>{{ formatNumber(status.i.icu, 2) }} A</span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span>Frequency:</span>
                                            <span>{{ formatNumber(status.i.ifr, 2) }} Hz</span>
                                        </v-list-item>
                                    </v-list>
                                </v-card>
                            </v-col>
                            <v-col v-if="isInverterDevice" cols="12" sm="6" md="4">
                                <v-card>
                                    <v-card-title class="d-flex align-center">
                                        <v-icon size="24">{{ mdiPowerSocket }}</v-icon>
                                        <v-toolbar-title class="text-h6 pl-3">
                                            AC output
                                        </v-toolbar-title>
                                    </v-card-title>
                                    <v-list>
                                        <v-list-item>
                                            <span>Voltage:</span>
                                            <span>{{ formatNumber(status.i.ovo, 1) }} V</span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span>Current:</span>
                                            <span>{{ formatNumber(status.i.ocu, 2) }} A</span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span>Frequency:</span>
                                            <span>{{ formatNumber(status.i.ofr, 2) }} Hz</span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span>Power:</span>
                                            <span>{{ formatNumber(status.i.lpo, 0) }} W</span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span>Load:</span>
                                            <span>{{ formatNumber(status.i.lpe, 0) }} %</span>
                                        </v-list-item>
                                    </v-list>
                                </v-card>
                            </v-col>
                            <v-col v-if="isInverterDevice" cols="12" sm="6" md="4">
                                <v-card>
                                    <v-card-title class="d-flex align-center">
                                        <v-icon size="24">{{ mdiServer }}</v-icon>
                                        <v-toolbar-title class="text-h6 pl-3">
                                            Inverter
                                        </v-toolbar-title>
                                    </v-card-title>
                                    <v-list>
                                        <v-list-item>
                                            <span>Model:</span>
                                            <span>{{ status.i.mo || '—' }}</span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span>State:</span>
                                            <span>{{ inverter_state }}</span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span>Temperature:</span>
                                            <span>{{ formatNumber(status.i.te, 1) }} °C</span>
                                        </v-list-item>
                                    </v-list>
                                </v-card>
                            </v-col>
                            <v-col cols="12" sm="6" md="4">
                                <v-card>
                                    <v-card-title class="d-flex align-center">
                                        <v-icon size="24">
                                            {{ mdiElectricSwitch }}
                                        </v-icon>
                                        <v-toolbar-title class="text-h6 pl-3">
                                            Output
                                        </v-toolbar-title>
                                    </v-card-title>
                                    <v-list>
                                        <v-list-item>
                                            <span
                                                >Out1:</span>
                                            <span class="ml-auto">
                                                <v-switch
                                                    color="accent"
                                                    v-model="status.o.o1"
                                                    @update:model-value="
                                                        toggle_out(
                                                            'out1',
                                                            $event
                                                        )
                                                    "
                                                    hide-details
                                                ></v-switch>
                                            </span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span
                                                >Out2:</span>
                                            <span class="ml-auto">
                                                <v-switch
                                                    color="accent"
                                                    v-model="status.o.o2"
                                                    @update:model-value="
                                                        toggle_out(
                                                            'out2',
                                                            $event
                                                        )
                                                    "
                                                    hide-details
                                                ></v-switch>
                                            </span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span
                                                >Out3:</span>
                                            <span class="ml-auto">
                                                <v-switch
                                                    color="accent"
                                                    v-model="status.o.o3"
                                                    @update:model-value="
                                                        toggle_out(
                                                            'out3',
                                                            $event
                                                        )
                                                    "
                                                    hide-details
                                                ></v-switch>
                                            </span>
                                        </v-list-item>
                                    </v-list>
                                </v-card>
                            </v-col>
                            <v-col v-if="isControllerDevice" cols="12" sm="6" md="4">
                                <v-card>
                                    <v-card-title class="d-flex align-center">
                                        <v-icon size="24">
                                            {{ mdiLightningBolt }}
                                        </v-icon>
                                        <v-toolbar-title class="text-h6 pl-3">
                                            Totals
                                        </v-toolbar-title>
                                    </v-card-title>
                                    <v-list>
                                        <v-list-item>
                                            <span
                                                >Generation:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{ status.b.generation }} Wh
                                            </span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span
                                                >Consumption:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{ status.b.consumption }} Wh
                                            </span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span
                                                >Total
                                                Generation:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{ status.b.total }} Wh
                                            </span>
                                        </v-list-item>
                                    </v-list>
                                </v-card>
                            </v-col>
                            <v-col v-if="isBatteryDevice" cols="12" sm="6" md="4">
                                <v-card>
                                    <v-card-title class="d-flex align-center">
                                        <v-icon
                                            :color="battery_color"
                                            size="24"
                                            >{{ battery_icon }}</v-icon
                                        >
                                        <v-toolbar-title class="text-h6 pl-3"
                                            >Battery pack</v-toolbar-title
                                        >
                                    </v-card-title>
                                    <v-list>
                                        <v-list-item
                                            ><span
                                                >Voltage:</span><span
                                                class="align-end"
                                                >{{
                                                    formatNumber(
                                                        status.bms.voltage
                                                    )
                                                }}
                                                V</span></v-list-item
                                        >
                                        <v-list-item
                                            ><span
                                                >Current:</span><span
                                                class="align-end"
                                                >{{
                                                    formatNumber(
                                                        status.bms.current
                                                    )
                                                }}
                                                A</span></v-list-item
                                        >
                                        <v-list-item
                                            ><span
                                                >Remaining:</span><span
                                                class="align-end"
                                                >{{
                                                    formatNumber(
                                                        status.bms.remaining
                                                    )
                                                }}
                                                Ah</span></v-list-item
                                        >
                                        <v-list-item
                                            ><span
                                                >Capacity:</span><span
                                                class="align-end"
                                                >{{
                                                    formatNumber(
                                                        status.bms.total
                                                    )
                                                }}
                                                Ah</span></v-list-item
                                        >
                                        <v-list-item
                                            ><span
                                                >Cycles:</span><span
                                                class="align-end"
                                                >{{
                                                    formatNumber(
                                                        status.bms.cycles,
                                                        0
                                                    )
                                                }}</span></v-list-item
                                        >
                                    </v-list>
                                </v-card>
                            </v-col>
                            <v-col v-if="isBatteryDevice" cols="12" sm="6" md="4">
                                <v-card>
                                    <v-card-title class="d-flex align-center">
                                        <v-icon size="24">{{
                                            mdiServer
                                        }}</v-icon>
                                        <v-toolbar-title class="text-h6 pl-3"
                                            >BMS</v-toolbar-title
                                        >
                                    </v-card-title>
                                    <v-list>
                                        <v-list-item
                                            ><span
                                                >BMS
                                                temperature:</span><span
                                                class="align-end"
                                                >{{
                                                    formatNumber(
                                                        status.bms.temperature,
                                                        1
                                                    )
                                                }}
                                                °C</span></v-list-item
                                        >
                                        <v-list-item
                                            ><span
                                                >Ambient
                                                temperatures:</span><span
                                                class="align-end"
                                                >{{
                                                    formatTemperatures(
                                                        status.bms
                                                            .ambientTemperatures
                                                    )
                                                }}</span></v-list-item
                                        >
                                        <v-list-item
                                            ><span
                                                >Heater
                                                temperatures:</span><span
                                                class="align-end"
                                                >{{
                                                    formatTemperatures(
                                                        status.bms
                                                            .heaterTemperatures
                                                    )
                                                }}</span></v-list-item
                                        >
                                    </v-list>
                                </v-card>
                            </v-col>
                            <v-col v-if="isBatteryDevice" cols="12" sm="6" md="4">
                                <v-card>
                                    <v-card-title class="d-flex align-center">
                                        <v-icon size="24">{{
                                            mdiLightningBolt
                                        }}</v-icon>
                                        <v-toolbar-title class="text-h6 pl-3"
                                            >Limits</v-toolbar-title
                                        >
                                    </v-card-title>
                                    <v-list>
                                        <v-list-item
                                            ><span
                                                >Charge
                                                voltage:</span><span
                                                class="align-end"
                                                >{{
                                                    formatNumber(
                                                        status.bms.chargeLimit
                                                            .voltage
                                                    )
                                                }}
                                                V</span></v-list-item
                                        >
                                        <v-list-item
                                            ><span
                                                >Charge
                                                current:</span><span
                                                class="align-end"
                                                >{{
                                                    formatNumber(
                                                        status.bms.chargeLimit
                                                            .current
                                                    )
                                                }}
                                                A</span></v-list-item
                                        >
                                        <v-list-item
                                            ><span
                                                >Discharge
                                                voltage:</span><span
                                                class="align-end"
                                                >{{
                                                    formatNumber(
                                                        status.bms
                                                            .dischargeLimit
                                                            .voltage
                                                    )
                                                }}
                                                V</span></v-list-item
                                        >
                                        <v-list-item
                                            ><span
                                                >Discharge
                                                current:</span><span
                                                class="align-end"
                                                >{{
                                                    formatNumber(
                                                        status.bms
                                                            .dischargeLimit
                                                            .current
                                                    )
                                                }}
                                                A</span></v-list-item
                                        >
                                    </v-list>
                                </v-card>
                            </v-col>
                            <v-col v-if="isBatteryDevice" cols="12">
                                <v-card>
                                    <v-card-title class="d-flex align-center">
                                        <v-icon size="24">{{
                                            mdiBattery
                                        }}</v-icon>
                                        <v-toolbar-title class="text-h6 pl-3"
                                            >Cells</v-toolbar-title
                                        >
                                    </v-card-title>
                                    <v-table>
                                        <template v-slot:default>
                                            <thead>
                                                <tr>
                                                    <th>Cell</th>
                                                    <th class="text-right">
                                                        Voltage
                                                    </th>
                                                    <th class="text-right">
                                                        Temperature
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr
                                                    v-for="cell in batteryCells"
                                                    :key="cell.number"
                                                >
                                                    <td>{{ cell.number }}</td>
                                                    <td class="text-right">
                                                        {{
                                                            formatNumber(
                                                                cell.voltage,
                                                                3
                                                            )
                                                        }}
                                                        V
                                                    </td>
                                                    <td class="text-right">
                                                        {{
                                                            formatNumber(
                                                                cell.temperature,
                                                                1
                                                            )
                                                        }}
                                                        °C
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </template>
                                    </v-table>
                                </v-card>
                            </v-col>
                            <v-col v-if="isControllerDevice" cols="12" sm="6" md="4">
                                <v-card>
                                    <v-card-title class="d-flex align-center">
                                        <v-icon size="24">
                                            {{ mdiServer }}
                                        </v-icon>
                                        <v-toolbar-title class="text-h6 pl-3">
                                            Controller
                                        </v-toolbar-title>
                                    </v-card-title>
                                    <v-list>
                                        <v-list-item>
                                            <span
                                                >Temperature:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{ status.s.temperature }} °C
                                            </span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span
                                                >State:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{ system_state }}
                                            </span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span
                                                >Error:</span>
                                            <span
                                                class="align-end"
                                            >
                                                <div class="d-flex flex-wrap justify-end ga-1">
                                                    <v-tooltip
                                                        v-for="item in system_errors"
                                                        :key="item.error"
                                                        location="bottom"
                                                    >
                                                        <template v-slot:activator="{ props }">
                                                            <v-chip
                                                                color="accent"
                                                                variant="outlined"
                                                                v-bind="props"
                                                                >{{
                                                                    item.error
                                                                }}</v-chip
                                                            >
                                                        </template>
                                                        <span>{{
                                                            item.tooltip
                                                        }}</span>
                                                    </v-tooltip>
                                                </div>
                                            </span>
                                        </v-list-item>
                                    </v-list>
                                </v-card>
                            </v-col>
                            <v-col cols="12" sm="6" md="4">
                                <v-card>
                                    <v-card-title class="d-flex align-center">
                                        <v-icon size="24">
                                            {{ mdiInformation }}
                                        </v-icon>
                                        <v-toolbar-title class="text-h6 pl-3">
                                            Status
                                        </v-toolbar-title>
                                    </v-card-title>
                                    <v-list>
                                        <v-list-item>
                                            <span
                                                >Uptime:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{
                                                    sec_to_human(status.uptime)
                                                }}
                                            </span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span
                                                >Heap:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{ status.heap }} bytes
                                            </span>
                                        </v-list-item>
                                        <v-list-item>
                                            <span
                                                >RSSI:</span>
                                            <span
                                                class="align-end"
                                            >
                                                {{ status.network.rssi }} dBm
                                            </span>
                                        </v-list-item>
                                    </v-list>
                                </v-card>
                            </v-col>
                        </v-row>
                    </template>
                    <template v-else>
                        <v-expansion-panels v-model="settingsPanel">
                            <v-expansion-panel>
                                <v-expansion-panel-title>
                                    <v-row no-gutters>
                                        <v-col cols="4">Device</v-col>
                                    </v-row>
                                </v-expansion-panel-title>
                                <v-expansion-panel-text>
                                    <v-select
                                        v-model="config.dev.type"
                                        :items="deviceOptions"
                                        item-title="text"
                                        label="Device type"
                                    ></v-select>

                                    <v-text-field
                                        label="Device name"
                                        v-model="config.dev.name"
                                    ></v-text-field>

                                    <v-text-field
                                        label="Address"
                                        type="number"
                                        min="1"
                                        max="255"
                                        :hint="
                                            config.dev.type === 'renogyInverter'
                                                ? 'Renogy inverters usually use address 32'
                                                : ''
                                        "
                                        persistent-hint
                                        v-model="config.dev.address"
                                    ></v-text-field>

                                    <v-expansion-panels multiple flat>
                                        <v-expansion-panel
                                            v-for="control in config.dev
                                                .outputControls"
                                            :key="control.label"
                                        >
                                            <v-expansion-panel-title
                                                class="pa-0"
                                            >
                                                <v-row no-gutters>
                                                    <v-col cols="4">{{
                                                        control.label
                                                    }}</v-col>
                                                    <v-col
                                                        cols="8"
                                                        class="text-medium-emphasis"
                                                    >
                                                        <v-row
                                                            no-gutters
                                                            style="width: 100%"
                                                        >
                                                            <v-col cols="6">
                                                                {{
                                                                    control.inputType !== 'disabled'
                                                                        ? (control.inverted
                                                                              ? "On below "
                                                                              : "Off below ") +
                                                                          `${control.range[0]}${inputTypes[control.inputType].unit}`
                                                                        : "Disabled"
                                                                }}
                                                            </v-col>
                                                            <v-col
                                                                cols="6"
                                                                v-if="control.inputType !== 'disabled'"
                                                            >
                                                                {{
                                                                    (control.inverted
                                                                        ? "Off above "
                                                                        : "On above ") +
                                                                    `${control.range[1]}${inputTypes[control.inputType].unit}`
                                                                }}
                                                            </v-col>
                                                        </v-row>
                                                    </v-col>
                                                </v-row>
                                            </v-expansion-panel-title>
                                            <v-expansion-panel-text flat>
                                                <v-select
                                                    v-model="control.inputType"
                                                    :items="inputOptions"
                                                    item-title="text"
                                                ></v-select>
                                                <v-checkbox
                                                    v-model="control.inverted"
                                                >
                                                    <template v-slot:label>
                                                        {{
                                                            control.inverted
                                                                ? "Inverted"
                                                                : "Not inverted"
                                                        }}
                                                    </template>
                                                </v-checkbox>
                                                <v-range-slider
                                                    thumb-label
                                                    track-color="primary"
                                                    track-fill-color="primary"
                                                    :disabled="control.inputType === 'disabled'"
                                                    v-model="control.range"
                                                    :step="inputTypes[control.inputType].step"
                                                    :min="inputTypes[control.inputType].min"
                                                    :max="inputTypes[control.inputType].max"
                                                >
                                                    <template
                                                        v-slot:thumb-label="props"
                                                    >
                                                        <v-icon>
                                                            {{
                                                                props.modelValue ==
                                                                control.range[0]
                                                                    ? control.inverted
                                                                        ? mdiPowerPlug
                                                                        : mdiPowerPlugOff
                                                                    : control.inverted
                                                                    ? mdiPowerPlugOff
                                                                    : mdiPowerPlug
                                                            }}
                                                        </v-icon>
                                                    </template>
                                                </v-range-slider>
                                                <v-row class="mb-2">
                                                    <v-col cols="6">
                                                        <v-text-field
                                                            v-model.number="control.range[0]"
                                                            :label="control.inverted ? 'On below' : 'Off below'"
                                                            :suffix="inputTypes[control.inputType].unit"
                                                            :step="inputTypes[control.inputType].step"
                                                            :disabled="control.inputType === 'disabled'"
                                                            hide-details
                                                            type="number"
                                                        ></v-text-field>
                                                    </v-col>
                                                    <v-col cols="6">
                                                        <v-text-field
                                                            v-model.number="control.range[1]"
                                                            :label="control.inverted ? 'Off above' : 'On above'"
                                                            :suffix="inputTypes[control.inputType].unit"
                                                            :step="inputTypes[control.inputType].step"
                                                            :disabled="control.inputType === 'disabled'"
                                                            hide-details
                                                            type="number"
                                                        ></v-text-field>
                                                    </v-col>
                                                </v-row>
                                            </v-expansion-panel-text>
                                            <v-divider></v-divider>
                                        </v-expansion-panel>
                                    </v-expansion-panels>

                                    <v-btn class="mt-4" @click="api_save_device"
                                        >Save Device config</v-btn
                                    >
                                    <v-btn
                                        class="mt-4 ml-sm-4"
                                        variant="text"
                                        :disabled="isDetecting"
                                        @click="api_detect_device"
                                        >Detect device</v-btn
                                    >
                                </v-expansion-panel-text>
                            </v-expansion-panel>

                            <v-expansion-panel>
                                <v-expansion-panel-title v-slot="{ expanded }">
                                    <v-row no-gutters>
                                        <v-col cols="4">WiFi</v-col>
                                        <v-col cols="8" class="text-medium-emphasis">
                                            <v-fade-transition leave-absolute>
                                                <v-row
                                                    v-if="!expanded"
                                                    no-gutters
                                                    style="width: 100%"
                                                >
                                                    <v-col cols="12" sm="6">
                                                        {{
                                                            status.network
                                                                .wifi_ap
                                                                .status ===
                                                            "enabled"
                                                                ? "AP"
                                                                : "Client"
                                                        }}
                                                    </v-col>
                                                    <v-col cols="12" sm="6">
                                                        {{
                                                            status.network
                                                                .wifi_ap
                                                                .status ===
                                                            "enabled"
                                                                ? status.network
                                                                      .wifi_ap
                                                                      .ip
                                                                : status.network
                                                                      .wifi_client
                                                                      .ip
                                                        }}
                                                    </v-col>
                                                </v-row>
                                            </v-fade-transition>
                                        </v-col>
                                    </v-row>
                                </v-expansion-panel-title>
                                <v-expansion-panel-text>
                                    <v-select
                                        label="WiFi mode"
                                        persistent-hint
                                        @update:model-value="set_wifi_mode"
                                        :model-value="wifi_mode"
                                        :items="wifiOptions"
                                        item-title="text"
                                    ></v-select>

                                    <template v-if="config.wifi.ap_enabled">
                                        <v-text-field
                                            label="SSID"
                                            v-model="config.wifi.ap_ssid"
                                        ></v-text-field>
                                        <v-text-field
                                            label="Password"
                                            type="password"
                                            v-model="config.wifi.ap_password"
                                        ></v-text-field>
                                    </template>

                                    <template v-if="config.wifi.client_enabled">
                                        <v-text-field
                                            label="SSID"
                                            v-model="config.wifi.client_ssid"
                                        ></v-text-field>
                                        <v-text-field
                                            label="Password"
                                            type="password"
                                            v-model="
                                                config.wifi.client_password
                                            "
                                        ></v-text-field>
                                        <v-switch
                                            v-model="
                                                config.wifi.client_dhcp_enabled
                                            "
                                            label="DHCP"
                                        ></v-switch>

                                        <template
                                            v-if="
                                                !config.wifi.client_dhcp_enabled
                                            "
                                        >
                                            <v-text-field
                                                label="IP"
                                                v-model="config.wifi.client_ip"
                                            ></v-text-field>
                                            <v-text-field
                                                label="Netmask"
                                                v-model="
                                                    config.wifi.client_mask
                                                "
                                            ></v-text-field>
                                            <v-text-field
                                                label="Gateway"
                                                v-model="
                                                    config.wifi.client_gateway
                                                "
                                            ></v-text-field>
                                            <v-text-field
                                                label="DNS"
                                                v-model="config.wifi.client_dns"
                                            ></v-text-field>
                                        </template>
                                    </template>
                                    <v-btn class="mt-4" @click="api_save_wifi"
                                        >Save WiFi config</v-btn
                                    >
                                </v-expansion-panel-text>
                            </v-expansion-panel>

                            <v-expansion-panel>
                                <v-expansion-panel-title v-slot="{ expanded }">
                                    <v-row no-gutters>
                                        <v-col cols="4">MQTT</v-col>
                                        <v-col cols="8" class="text-medium-emphasis">
                                            <v-fade-transition leave-absolute>
                                                <v-row
                                                    v-if="!expanded"
                                                    no-gutters
                                                    style="width: 100%"
                                                >
                                                    <v-col cols="6">
                                                        {{
                                                            capitalize(status.mqtt.status)
                                                        }}
                                                    </v-col>
                                                </v-row>
                                            </v-fade-transition>
                                        </v-col>
                                    </v-row>
                                </v-expansion-panel-title>
                                <v-expansion-panel-text>
                                    <v-switch
                                        v-model="config.mqtt.enabled"
                                        :label="
                                            config.mqtt.enabled
                                                ? 'Enabled'
                                                : 'Disabled'
                                        "
                                    >
                                    </v-switch>
                                    <template v-if="config.mqtt.enabled">
                                        <v-text-field
                                            label="Server"
                                            v-model="config.mqtt.server"
                                        ></v-text-field>
                                        <v-text-field
                                            label="Port"
                                            type="number"
                                            v-model="config.mqtt.port"
                                        ></v-text-field>
                                        <v-text-field
                                            label="Id"
                                            v-model="config.mqtt.id"
                                        ></v-text-field>
                                        <v-text-field
                                            label="User"
                                            v-model="config.mqtt.user"
                                        ></v-text-field>
                                        <v-text-field
                                            label="Password"
                                            type="password"
                                            v-model="config.mqtt.password"
                                        ></v-text-field>
                                        <v-text-field
                                            label="Topic"
                                            v-model="config.mqtt.topic"
                                        ></v-text-field>
                                        <v-text-field
                                            label="Update interval (seconds)"
                                            type="number"
                                            min="1"
                                            max="240"
                                            v-model="config.mqtt.interval"
                                        ></v-text-field>
                                        <v-switch
                                            v-model="config.mqtt.hadisco"
                                            label="Homeassistant Discovery"
                                        >
                                        </v-switch>
                                        <v-text-field
                                            v-if="config.mqtt.hadisco"
                                            label="Discovery Topic"
                                            v-model="config.mqtt.hadiscotopic"
                                        ></v-text-field>
                                        <v-switch
                                            v-model="config.mqtt.split"
                                            label="Split data into individual topics"
                                        >
                                        </v-switch>
                                    </template>
                                    <v-btn class="mt-4" @click="api_save_mqtt"
                                        >Save MQTT config</v-btn
                                    >
                                </v-expansion-panel-text>
                            </v-expansion-panel>

                            <v-expansion-panel>
                                <v-expansion-panel-title v-slot="{ expanded }">
                                    <v-row no-gutters>
                                        <v-col cols="4">PVOutput</v-col>
                                        <v-col cols="8" class="text-medium-emphasis">
                                            <v-fade-transition leave-absolute>
                                                <v-row
                                                    v-if="!expanded"
                                                    no-gutters
                                                    style="width: 100%"
                                                >
                                                    <v-col cols="6">
                                                        {{
                                                            capitalize(status.pvo.status)
                                                        }}
                                                    </v-col>
                                                </v-row>
                                            </v-fade-transition>
                                        </v-col>
                                    </v-row>
                                </v-expansion-panel-title>
                                <v-expansion-panel-text>
                                    <v-switch
                                        v-model="config.pvo.enabled"
                                        :label="
                                            config.pvo.enabled
                                                ? 'Enabled'
                                                : 'Disabled'
                                        "
                                    >
                                    </v-switch>
                                    <template v-if="config.pvo.enabled">
                                        <v-text-field
                                            label="API Key"
                                            v-model="config.pvo.api_key"
                                        ></v-text-field>
                                        <v-text-field
                                            label="System ID"
                                            type="number"
                                            v-model="config.pvo.system_id"
                                        ></v-text-field>
                                        <v-text-field
                                            label="Time offset from UTC"
                                            type="number"
                                            v-model="config.pvo.time_offset"
                                        ></v-text-field>
                                    </template>
                                    <v-btn class="mt-4" @click="api_save_pvo"
                                        >Save PVOutput config</v-btn
                                    >
                                </v-expansion-panel-text>
                            </v-expansion-panel>

                            <v-expansion-panel value="update">
                                <v-expansion-panel-title v-slot="{ expanded }">
                                    <v-row no-gutters>
                                        <v-col cols="4">Software update</v-col>
                                        <v-col cols="8" class="text-medium-emphasis">
                                            <v-fade-transition leave-absolute>
                                                <v-row
                                                    v-if="!expanded"
                                                    no-gutters
                                                    style="width: 100%"
                                                >
                                                    <v-col cols="6"
                                                        >Software Version:
                                                        {{ status.version || "—" }}</v-col
                                                    >
                                                </v-row>
                                            </v-fade-transition>
                                        </v-col>
                                        <v-progress-linear
                                            :active="ota_progress > 0"
                                            :model-value="ota_progress"
                                            color="primary"
                                            absolute
                                            location="bottom"
                                        ></v-progress-linear>
                                    </v-row>
                                </v-expansion-panel-title>
                                <v-expansion-panel-text>
                                    <software-update
                                        :current="status.version"
                                        :uptime="status.uptime"
                                        :uploaded="Number(status.ota.progress)"
                                        @finished="status.ota.progress = 0"
                                    ></software-update>

                                    <v-divider class="my-6"></v-divider>

                                    <div class="text-subtitle-1 mb-2">
                                        Manual update
                                    </div>
                                    <v-file-input
                                        label="Select software binary to upload"
                                        accept=".bin, application/octet-stream"
                                        truncate-length="50"
                                        show-size
                                        name="data"
                                        required
                                        @update:model-value="ota_file_changed"
                                    ></v-file-input>
                                    <v-btn
                                        title="Upload software"
                                        @click="api_submit_ota"
                                    >
                                        submit
                                    </v-btn>
                                </v-expansion-panel-text>
                            </v-expansion-panel>
                        </v-expansion-panels>
                    </template>
                </v-container>
            </v-container>
        </v-main>
    </v-app>
</template>

<script>
import { api_mixin } from "@/api_mixin";
import SoftwareUpdate from "@/SoftwareUpdate.vue";
import { capitalize, sec_to_human } from "@/utils";
import {
    mdiGithub,
    mdiCog,
    mdiHome,
    mdiLanConnect,
    mdiLanPending,
    mdiLanDisconnect,
    mdiSolarPanel,
    mdiBattery,
    mdiBatteryOutline,
    mdiBattery10,
    mdiBattery20,
    mdiBattery30,
    mdiBattery40,
    mdiBattery50,
    mdiBattery60,
    mdiBattery70,
    mdiBattery80,
    mdiBattery90,
    mdiPowerPlug,
    mdiPowerPlugOff,
    mdiServer,
    mdiInformation,
    mdiElectricSwitch,
    mdiDownload,
    mdiLightningBolt,
    mdiTransmissionTower,
    mdiPowerSocket,
} from "@mdi/js";

export default {
    name: "App",
    mixins: [api_mixin],
    components: {
        SoftwareUpdate,
    },
    data() {
        return {
            mdiGithub: mdiGithub,
            mdiCog: mdiCog,
            mdiHome: mdiHome,

            mdiLanConnect: mdiLanConnect,
            mdiLanPending: mdiLanPending,
            mdiLanDisconnect: mdiLanDisconnect,

            mdiSolarPanel: mdiSolarPanel,
            mdiBattery: mdiBattery,

            mdiPowerPlug: mdiPowerPlug,
            mdiPowerPlugOff: mdiPowerPlugOff,

            mdiServer: mdiServer,

            mdiInformation: mdiInformation,

            mdiElectricSwitch: mdiElectricSwitch,

            mdiDownload: mdiDownload,

            mdiLightningBolt: mdiLightningBolt,
            mdiTransmissionTower: mdiTransmissionTower,
            mdiPowerSocket: mdiPowerSocket,

            displaySettings: false,
            settingsPanel: undefined,
            wifiOptions: [
                {
                    text: "Client",
                    value: "client",
                },
                {
                    text: "Access point",
                    value: "ap",
                },
            ],
            deviceOptions: [
                { text: "Auto detect", value: "auto" },
                { text: "Dummy (test data)", value: "dummy" },
                { text: "Renogy controller", value: "renogy" },
                { text: "Renogy battery", value: "renogyBattery" },
                { text: "Epever controller", value: "epever" },
                {
                    text: "Renogy inverter (experimental)",
                    value: "renogyInverter",
                },
            ],

            controllerErrors: {
                0x80000000: "Fan alarm", // E16
                0x40000000: "Charge MOS short circuit", // E15
                0x20000000: "Anti-reverse MOS short circuit", // E14
                0x10000000: "Solar panel reversly connected", // E13
                0x8000000: "Solar panel working point over-voltage", // E12
                0x4000000: "Solar panel counter current", // E11
                0x2000000: "Photovoltaic input side over voltage", // E10
                0x1000000: "Photovoltaic input side short circuit", // E9
                0x800000: "Photovoltaic input overpower", // E8
                0x400000: "Ambient temperature too high", // E7
                0x200000: "Controller temperature too high", // E6
                0x100000: "Overpower or load over-current", // E5
                0x80000: "Load short circuit", // E4
                0x40000: "Battery under-voltage warning", // E3
                0x20000: "Battery over-voltage", // E2
                0x10000: "Battery over-discharge", // E1
            },
            inputTypes: {
                disabled: { unit: "", min: 0, max: 160, step: 0.1 },
                bsoc: { unit: "%", min: 0, max: 100, step: 1 },
                btemp: { unit: "°C", min: -20, max: 100, step: 1 },
                bvoltage: { unit: "V", min: 0, max: 48, step: 0.1 },
                pvoltage: { unit: "V", min: 0, max: 160, step: 0.1 },
                pcurrent: { unit: "A", min: 0, max: 120, step: 0.1 },
                ctemp: { unit: "°C", min: -20, max: 100, step: 1 },
            },
            inputOptions: [
                {
                    text: "Disabled",
                    value: "disabled",
                },
                {
                    text: "Battery SOC",
                    value: "bsoc",
                },
                {
                    text: "Battery Voltage",
                    value: "bvoltage",
                },
                {
                    text: "Battery Temperature",
                    value: "btemp",
                },
                {
                    text: "Panel Voltage",
                    value: "pvoltage",
                },
                {
                    text: "Panel Current",
                    value: "pcurrent",
                },
                {
                    text: "Controller Temperature",
                    value: "ctemp",
                },
            ],
        };
    },
    computed: {
        wifi_mode() {
            return this.config.wifi.ap_enabled ? "ap" : "client";
        },

        deviceType() {
            // Prefer the live type, config.dev.type may be an unsaved edit
            return this.status.type ?? this.config.dev.type;
        },

        isBatteryDevice() {
            return this.deviceType === "renogyBattery";
        },

        isDetecting() {
            return this.deviceType === "auto";
        },

        isInverterDevice() {
            return this.deviceType === "renogyInverter";
        },

        isControllerDevice() {
            return (
                !this.isBatteryDevice &&
                !this.isInverterDevice &&
                !this.isDetecting
            );
        },

        inverter_state() {
            return (
                {
                    0: "Charging deactivated",
                    1: "Constant current",
                    2: "Constant voltage",
                    4: "Floating",
                    6: "Battery activation",
                    7: "Battery disconnecting",
                }[this.status.i.st] ?? "Unknown state"
            );
        },

        batterySoc() {
            if (!this.isBatteryDevice) {
                return this.status.b.charge;
            }
            if (!this.status.bms.total) {
                return 0;
            }
            return (this.status.bms.remaining / this.status.bms.total) * 100;
        },

        batteryCells() {
            return this.status.bms.cells.filter((cell) => cell.voltage != null);
        },

        battery_icon() {
            if (this.batterySoc < 10) {
                return mdiBatteryOutline;
            }
            if (this.batterySoc < 20) {
                return mdiBattery10;
            }
            if (this.batterySoc < 30) {
                return mdiBattery20;
            }
            if (this.batterySoc < 40) {
                return mdiBattery30;
            }
            if (this.batterySoc < 50) {
                return mdiBattery40;
            }
            if (this.batterySoc < 60) {
                return mdiBattery50;
            }
            if (this.batterySoc < 70) {
                return mdiBattery60;
            }
            if (this.batterySoc < 80) {
                return mdiBattery70;
            }
            if (this.batterySoc < 90) {
                return mdiBattery80;
            }
            if (this.batterySoc < 100) {
                return mdiBattery90;
            }
            return mdiBattery;
        },

        battery_color() {
            if (this.batterySoc < 33) {
                return "red";
            }
            if (this.batterySoc < 66) {
                return "orange";
            }
            return "green";
        },

        info_panel() {
            switch (this.connectionState) {
                // reconnecting
                case 0:
                    return {
                        color: "accent",
                        icon: mdiLanPending,
                        message: "Reconnecting",
                    };
                // connected
                case 1:
                    return {
                        color: "primary",
                        icon: mdiLanConnect,
                        message: "Connected",
                    };
                // disconnected
                default:
                    return {
                        color: "error",
                        icon: mdiLanDisconnect,
                        message: "Disconnected",
                    };
            }
        },

        system_state() {
            switch (this.status.s.state) {
                case 0:
                    return "Charging deactivated";
                case 1:
                    return "Charging activated";
                case 2:
                    return "MPPT Charging mode";
                case 3:
                    return "Equalizing charging mode";
                case 4:
                    return "Boost charging mode";
                case 5:
                    return "Floating charging mode";
                case 6:
                    return "Current limiting (Overpower)";
                default:
                    return "Unknown state";
            }
        },

        system_errors() {
            const errors = [];
            for (let i = 1; i <= 16; ++i) {
                // >>> 0 keeps the value unsigned, otherwise E16 is negative
                const flag = (1 << (15 + i)) >>> 0;
                if ((this.status.s.error & flag) !== 0) {
                    errors.push({
                        error: `E${i}`,
                        tooltip: this.controllerErrors[flag],
                    });
                }
            }
            return errors.length
                ? errors
                : [{ error: "E0", tooltip: "No error" }];
        },

        ota_progress() {
            return this.status.ota.size <= 0
                ? 0
                : this.status.ota.progress / this.status.ota.size;
        },
    },
    methods: {
        capitalize,
        sec_to_human,
        formatNumber(value, digits = 2) {
            return typeof value === "number" ? value.toFixed(digits) : "—";
        },
        formatTemperatures(values) {
            const temperatures = values
                .filter((value) => typeof value === "number")
                .map((value) => `${value.toFixed(1)} °C`);
            return temperatures.length ? temperatures.join(", ") : "—";
        },
        show_update() {
            this.displaySettings = true;
            this.settingsPanel = "update";
        },
        toggle_out(output, value) {
            const json = {};
            json[output] = value;
            this.api_post_control(json);
        },
        set_wifi_mode(value) {
            value = typeof value == "string" ? value : value.value;
            if (value === "ap") {
                this.config.wifi.ap_enabled = true;
                this.config.wifi.client_enabled = false;
            } else {
                this.config.wifi.ap_enabled = false;
                this.config.wifi.client_enabled = true;
            }
        },
        ota_file_changed(file) {
            this.status.ota.file = file;
            if (file != null) {
                // We need a computed ota_progress value that lies in range [0-100],
                // so we divide by 100 here so we do not need to to multiply later by 100 in every step
                this.status.ota.size = file.size / 100.0;
            } else {
                this.status.ota.size = 0;
            }
        },
    },
};
</script>

<style>
.v-list-item__content {
    align-items: center;
    display: flex;
    gap: 0.5rem;
}

.v-list-item__content > span:last-child {
    margin-left: auto;
    text-align: right;
}

/* Let banner messages wrap instead of cutting them off on small screens */
.v-banner.v-banner--one-line .v-banner-text {
    -webkit-line-clamp: unset;
    line-clamp: unset;
}
</style>
