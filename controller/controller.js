const { query } = require('express');
const dbconfig = require('../dbconfig/db');
const sql = require('mssql/msnodesqlv8');
const axios = require('axios');
const fs = require("fs");
const path = require("path");
const config = require('../dbconfig/db'); 
const bcrypt = require("bcryptjs");



//store
const AllGetApi = async function (req, res) {
    try {
        let query = req.query;
        let operation=query.operation

        let pool = await sql.connect(dbconfig.config);

        let threeDigit = operation.substring(0, 3)

        let findData = await pool.request()
            .input('inputName', sql.NVarChar(50),query.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('CustomerCode', sql.NVarChar(50), query.customerCode)
            // .input('username', sql.NVarChar(50), query.username)
            // .input('password', sql.NVarChar(50), query.password)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_AllGetApi');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const AllGetApi2v = async function (req, res) {
    try {
        let query = req.query;
        let operation=query.operation

        let pool = await sql.connect(dbconfig.config);

        let threeDigit = operation.substring(0, 3)

        let findData = await pool.request()
            .input('inputName', sql.NVarChar(50),query.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Vendor_code', sql.NVarChar(50), query.Vendor_code)
            .input('PickupBoy', sql.NVarChar(50), query.PickupBoy)
            // .input('password', sql.NVarChar(50), query.password)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_AllGetApi2v');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const AdminLogin = async function (req, res) {
    try {
        const query = req.query;

        const pool = await sql.connect(dbconfig.config);

        const findData = await pool.request()
            .input('UserName', sql.NVarChar(50), query.userName)
            .input('Password', sql.NVarChar(50), query.password)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('AdminLogin');

        const result = findData.recordset;

        if (result && result.length > 0) {
            const responseJSON = result[0][""];
            return res.status(200).send(JSON.parse(responseJSON));
        } else {
            return res.status(200).send({
                status: 1,
                message: 'Login Failed',
                count: 0,
                data: []
            });
        }
    } catch (error) {
        console.error('Error in AdminLogin:', error);
        return res.status(500).send({
            status: -1,
            message: `Server Error: ${error.message}`,
            count: 0,
            data: []
        });
    }
};

// const postVendorRate1 = async function (req, res) {
//     try {
//         let body = req.body;
//         let operation=body.operation

//         let pool = await sql.connect(dbconfig.config);

//         let threeDigit = operation.substring(0, 3)

//         let findData = await pool.request()
//             // .input('inputName', sql.NVarChar(50),body.masterName)
//             .input('operationName', sql.NVarChar(50),operation)
//             .input('orgin_code', sql.NVarChar(50), body.orginCode)
//             .input('Destination_code', sql.NVarChar(50), body.destinationCode)
//             .input('mode_code', sql.NVarChar(50), body.modeCode)
//             .output('ResultStatus', sql.Int)
//             .output('ResultMessage', sql.NVarChar(50))
//             .execute('Sp_PostVendorRate');

//         let status = findData.output.ResultStatus;
//         let message = findData.output.ResultMessage;

//         if (threeDigit == 'get') {
//             let result = findData.recordset;

//             if (result.length === 0) {
//                 return res.send({ status:0, message: 'Data not found' });
//             }
//             return res.status(200).send({ Data: result, status: status, message: message });
//         }
//         return res.status(200).send({ status: status, message: message });

//     } catch (error) {
//         return res.status(500).send({ status: 0, message: error.message });
//     }
// };






//normal

const postVendorRate = async function (req, res) {
    try {
        let body = req.body;
        let operation = body.operation || '';

        let pool = await sql.connect(dbconfig.config);

        let findData = await pool.request()
            .input('operationName', sql.NVarChar(50), operation)
            .input('orgin_code', sql.NVarChar(50), body.orginCode)
            .input('Destination_code', sql.NVarChar(50), body.destinationCode)
            .input('mode_code', sql.NVarChar(50), body.modeCode)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(sql.MAX))
            .execute('Sp_PostVendorRate');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;
        let result = findData.recordset;

        if (operation.startsWith('get') || operation === 'postVendorRate') {
            if (!result || result.length === 0) {
                return res.status(200).send({ status: 0, message: 'Data not found' });
            }
            return res.status(200).send({ status: status, message: message, data: result });
        } else {
            return res.status(200).send({ status: status, message: message });
        }

    } catch (error) {
        console.error('Error in postVendorRate1:', error);
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const GetShip = async (req, res) => {
  try {
    const Customer_Code = req.query.Customer_Code;

    if (!Customer_Code) {
      return res.status(400).json({ status: 0, message: "Customer_Code is required" });
    }

    let pool = await sql.connect(dbconfig.config);

    const query = `
      SELECT Shipper_Code, Shipper_name, pin, phone
      FROM shipperMast
      WHERE Customer_Code = @Customer_Code
    `;

    let result = await pool.request()
      .input('Customer_Code', sql.NVarChar(50), Customer_Code)
      .query(query);

    if (result.recordset.length > 0) {
      const data = result.recordset.map(row => ({
        Shipper_Code: row.Shipper_Code,
        Shipper_Name: row.Shipper_name,
        Pincode: row.pin,
        PhoneNo: row.phone
      }));

      return res.status(200).json({
        status: 0,
        message: "Data Found",
        count: data.length,
        data: data
      });

    } else {
      return res.status(404).json({
        status: 1,
        message: "Data Not Found",
        count: 0
      });
    }

  } catch (error) {
    console.error("GetShip error:", error);
    return res.status(500).json({
      status: 0,
      message: error.message
    });
  }
};

const GetPin = async (req, res) => {
  const { Pincode } = req.query;

  if (!Pincode) {
    return res.status(400).send({
      status: 0,
      message: "Pincode is required"
    });
  }

  try {
    const pool = await sql.connect(dbconfig.config);

    const strQuery = `
      SELECT p.Area_name, p.pincode, p.destination_code, p.state_code, p.country_code,
             d.destination_name, s.state_Name, c.country_name
      FROM PincodeMast p
      INNER JOIN destinationmast d ON p.Destination_Code = d.destination_code
      LEFT JOIN StateMast s ON p.State_Code = s.State_Code
      LEFT JOIN countrymast c ON p.Country_Code = c.Country_Code
      WHERE p.pincode = @Pincode
    `;

    const result = await pool.request()
      .input('Pincode', sql.NVarChar(50), Pincode)
      .query(strQuery);

    const rows = result.recordset;

    if (rows.length > 0) {
      const data = rows.map(row => ({
        Pincode: row.pincode,
        Area_name: row.Area_name,
        Destination_Name: row.destination_name,
        Destination_code: row.destination_code,
        state_Name: row.state_Name,
        State_code: row.state_code,
        Country_Name: row.country_name,
        Country_code: row.country_code
      }));

      return res.status(200).send({
        status: 0,
        message: "Data Found",
        count: rows.length,
        data: data
      });

    } else {
      return res.status(200).send({
        status: 1,
        message: "Enter Valid Pincode",
        count: 0
      });
    }

  } catch (error) {
    console.error("GetPin error:", error);
    return res.status(500).send({
      status: 0,
      message: error.message
    });
  }
};

const getConsignee = async (req, res) => {
  try {
    const { Customer_Code } = req.query;

    if (!Customer_Code) {
      return res.status(400).json({ status: 0, message: 'Customer_Code is required', count: 0 });
    }

    const pool = await sql.connect(dbconfig.config);

    const result = await pool.request()
      .input('Customer_Code', sql.NVarChar(50), Customer_Code)
      .query(`
        SELECT Consignee_Code, Consignee_name, Consignee_pin, Consignee_Tel 
        FROM ConsigneeMast 
        WHERE Customer_Code = @Customer_Code
      `);

    const rows = result.recordset;

    if (rows.length === 0) {
      return res.status(200).json({ status: 1, message: 'Data Not Found', count: 0 });
    }

    const data = rows.map(row => ({
      Consignee_Code: row.Consignee_Code,
      Consignee_Name: row.Consignee_name,
      Pincode: row.Consignee_pin,
      PhoneNo: row.Consignee_Tel
    }));

    return res.status(200).json({
      status: 0,
      message: 'Data Found',
      count: data.length,
      data: data
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 0, message: error.message, count: 0 });
  }
};

const getAdminDashboard = async (req, res) => {
  try {
    const pool = await sql.connect(dbconfig.config);

    // Initialize variables
    let AmtToPay = 0;
    let AmtPaid = 0;
    let ActiveVendors = 0;
    let InactiveVendors = 0;
    let VendorSales = 0;
    let Intransit = 0;
    let Delivered = 0;
    let Undelivered = 0;

    // Query 1 - AmtToPay
    let result1 = await pool.request().query(`SELECT COALESCE(SUM(commission_amt),0) AS AmtToPay FROM entrymast WHERE commission_amt > 0 AND commission_paid = 0`);
    AmtToPay = parseFloat(result1.recordset[0].AmtToPay).toFixed(2);

    // Query 2 - AmtPaid
    let result2 = await pool.request().query(`SELECT COALESCE(SUM(commission_paid),0) AS AmtPaid FROM entrymast`);
    AmtPaid = parseFloat(result2.recordset[0].AmtPaid).toFixed(2);

    // Query 3 - Active Vendors
    let result3 = await pool.request().query(`SELECT COUNT(*) AS ActiveVendors FROM vendormast WHERE status='Active'`);
    ActiveVendors = result3.recordset[0].ActiveVendors;

    // Query 4 - Inactive Vendors
    let result4 = await pool.request().query(`SELECT COUNT(*) AS InactiveVendors FROM vendormast WHERE status='' OR status IS NULL OR status='Inactive'`);
    InactiveVendors = result4.recordset[0].InactiveVendors;

    // Query 5 - Vendor Sales
    let result5 = await pool.request().query(`SELECT COALESCE(SUM(e.Totalamt),0) AS VendorSales FROM entrymast e INNER JOIN vendormast v ON e.vendor_code1 = v.vendor_code WHERE v.status='Active'`);
    VendorSales = parseFloat(result5.recordset[0].VendorSales).toFixed(2);

    // Query 6 - Intransit
    let result6 = await pool.request().query(`SELECT COUNT(*) AS Intransit FROM entrymast WHERE status='Intransit'`);
    Intransit = result6.recordset[0].Intransit;

    // Query 7 - Delivered
    let result7 = await pool.request().query(`SELECT COUNT(*) AS Delivered FROM entrymast WHERE status='Delivered'`);
    Delivered = result7.recordset[0].Delivered;

    // Query 8 - Undelivered
    let result8 = await pool.request().query(`SELECT COUNT(*) AS Undelivered FROM entrymast WHERE status='UnDelivered'`);
    Undelivered = result8.recordset[0].Undelivered;

    // Response
    const response = {
      status: 0,
      message: "Data Found",
      count: 1,
      data: {
        AmtToPay,
        AmtPaid,
        VendorSales,
        InactiveVendors,
        ActiveVendors,
        Intransit,
        Delivered,
        Undelivered
      }
    };

    res.status(200).json(response);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: 1,
      message: "Data Not Found",
      error: error.message,
      count: 0,
      data: {
        AmtToPay: "0.00",
        AmtPaid: "0.00",
        VendorSales: "0.00",
        InactiveVendors: 0,
        ActiveVendors: 0,
        Intransit: 0,
        Delivered: 0,
        Undelivered: 0
      }
    });
  }
};

const getAdminLogin = async (req, res) => {
  const { UserName, Password } = req.query; // or req.body if POST

  try {
    const pool = await sql.connect(dbconfig.config);

    const query = `
      SELECT b.Branch_code, b.username, b.usertype, l.logo, l.companyname
      FROM branchmast b
      INNER JOIN locationmast l ON b.branch_code = l.location_code
      WHERE b.username = @UserName AND b.password = @Password
    `;

    const result = await pool.request()
      .input('UserName', sql.NVarChar(50), UserName)
      .input('Password', sql.NVarChar(50), Password)
      .query(query);

    const rows = result.recordset;

    const adminData = rows.map(row => ({
      Branch_code: row.Branch_code,
      Username: row.username,
      Company_Name: row.companyname,
      Logo: row.logo, // Adjust if you want to base64 encode from buffer
      UserType: row.usertype
    }));

    if (rows.length > 0) {
      res.status(200).json({
        status: 0,
        message: 'Login Successful',
        count: rows.length,
        data: adminData
      });
    } else {
      res.status(200).json({
        status: 1,
        message: 'Login Failed',
        count: 0,
        data: []
      });
    }

  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: 1,
      message: 'Server Error',
      count: 0,
      error: error.message
    });
  }
};

const GetState = async function (req, res) {
    try {
        const pool = await sql.connect(dbconfig.config);

        const result = await pool.request()
            .query("SELECT State_code, State_name FROM Statemast ORDER BY State_name");

        const rows = result.recordset;

        if (rows.length > 0) {
            const data = rows.map(row => ({
                State_Code: row.State_code,
                State_Name: row.State_name
            }));

            return res.status(200).send({
                status: 0,
                message: "Data Found",
                count: data.length,
                data: data
            });
        } else {
            return res.status(200).send({
                status: 1,
                message: "Data Not Found",
                count: 0,
                data: []
            });
        }
    } catch (error) {
        console.error('Error in GetState:', error);
        return res.status(500).send({
            status: -1,
            message: `Server Error: ${error.message}`,
            count: 0,
            data: []
        });
    }
};

const GetDestination = async function (req, res) {
    try {
        const pool = await sql.connect(dbconfig.config);

        const result = await pool.request()
            .query("SELECT destination_code, destination_name FROM destinationmast ORDER BY destination_name");

        const rows = result.recordset;

        if (rows.length > 0) {
            const data = rows.map(row => ({
                Destination_Code: row.destination_code,
                Destination_Name: row.destination_name
            }));

            return res.status(200).send({
                status: 0,
                message: "Data Found",
                count: data.length,
                data: data
            });
        } else {
            return res.status(200).send({
                status: 1,
                message: "Data Not Found",
                count: 0,
                data: []
            });
        }
    } catch (error) {
        console.error('Error in GetDestination:', error);
        return res.status(500).send({
            status: -1,
            message: `Server Error: ${error.message}`,
            count: 0,
            data: []
        });
    }
};

const GetDestName = async function (req, res) {
    try {
        const code = req.query.code; // Assuming you pass destination_code as query parameter

        const pool = await sql.connect(dbconfig.config);

        const result = await pool.request()
            .input('code', sql.NVarChar(50), code)
            .query("SELECT destination_code, destination_name FROM destinationmast WHERE destination_code = @code");

        const rows = result.recordset;

        if (rows.length > 0) {
            const data = rows.map(row => ({
                Destination_Code: row.destination_code,
                Destination_Name: row.destination_name
            }));

            return res.status(200).send({
                status: 0,
                message: "Data Found",
                count: data.length,
                data: data
            });
        } else {
            return res.status(200).send({
                status: 1,
                message: "Data Not Found",
                count: 0,
                data: []
            });
        }
    } catch (error) {
        console.error('Error in GetDestName:', error);
        return res.status(500).send({
            status: -1,
            message: `Server Error: ${error.message}`,
            count: 0,
            data: []
        });
    }
};

const GetProduct = async function (req, res) {
    try {
        const pool = await sql.connect(dbconfig.config);

        const result = await pool.request()
            .query("SELECT product_code, product_name FROM productmast ORDER BY product_name");

        const rows = result.recordset;

        if (rows.length > 0) {
            const data = rows.map(row => ({
                Product_Code: row.product_code,
                Product_Name: row.product_name
            }));

            return res.status(200).send({
                status: 0,
                message: "Data Found",
                count: data.length,
                data: data
            });
        } else {
            return res.status(200).send({
                status: 1,
                message: "Data Not Found",
                count: 0,
                data: []
            });
        }
    } catch (error) {
        console.error('Error in GetProduct:', error);
        return res.status(500).send({
            status: -1,
            message: `Server Error: ${error.message}`,
            count: 0,
            data: []
        });
    }
};

const GetCustomer = async function (req, res) {
    try {
        const pool = await sql.connect(dbconfig.config);

        const result = await pool.request()
            .query(`SELECT Customer_Code, customer_name, customer_Add1, customer_Add2, customer_Add3, customer_Pin, customer_Tel, 
                    customer_eMail 
                    FROM customermast 
                    ORDER BY customer_name`);

        const rows = result.recordset;

        if (rows.length > 0) {
            const data = rows.map(row => ({
                Customer_Code: row.Customer_Code,
                Customer_Name: row.customer_name,
                Customer_Add1: row.customer_Add1,
                Customer_Add2: row.customer_Add2,
                Customer_Add3: row.customer_Add3,
                Customer_Pin: row.customer_Pin,
                Customer_Tel: row.customer_Tel,
                Customer_Email: row.customer_eMail
            }));

            return res.status(200).send({
                status: 0,
                message: "Data Found",
                count: data.length,
                data: data
            });
        } else {
            return res.status(200).send({
                status: 1,
                message: "Data Not Found",
                count: 0,
                data: []
            });
        }
    } catch (error) {
        console.error('Error in GetCustomer:', error);
        return res.status(500).send({
            status: -1,
            message: `Server Error: ${error.message}`,
            count: 0,
            data: []
        });
    }
};

const GetProfile = async function (req, res) {
    try {
        const Customer_Code = req.query.Customer_Code; // Assuming customer code is passed as query parameter

        const pool = await sql.connect(dbconfig.config);

        const result = await pool.request()
            .input('Customer_Code', sql.NVarChar(50), Customer_Code)
            .query(`SELECT 
                        c.customer_code,
                        c.customer_name,
                        c.customer_add1,
                        c.customer_add2,
                        c.customer_add3,
                        c.customer_pin,
                        c.customer_tel,
                        c.location_code,
                        d.destination_name,
                        c.customer_email,
                        c.GSTNo
                    FROM 
                        customermast c
                    JOIN 
                        destinationmast d ON c.location_code = d.destination_code
                    WHERE 
                        c.customer_code = @Customer_Code`);

        const rows = result.recordset;

        if (rows.length > 0) {
            const data = rows.map(row => ({
                Customer_code: row.customer_code,
                Customer_Name: row.customer_name,
                Add1: row.customer_add1,
                Add2: row.customer_add2,
                Add3: row.customer_add3,
                City_code: row.location_code,
                City: row.destination_name,
                Email: row.customer_email,
                Mobile: row.customer_tel,
                GSTNO: row.GSTNo,
                Pin: row.customer_pin
            }));

            return res.status(200).send({
                status: 0,
                message: "Data Found",
                count: data.length,
                data: data
            });
        } else {
            return res.status(200).send({
                status: 1,
                message: "Data Not Found",
                count: 0,
                data: []
            });
        }
    } catch (error) {
        console.error('Error in GetProfile:', error);
        return res.status(500).send({
            status: -1,
            message: `Server Error: ${error.message}`,
            count: 0,
            data: []
        });
    }
};

const GetLoginCust = async function (req, res) {
    try {
        const Phone = req.query.Phone; // Assuming phone number is passed as query parameter

        const pool = await sql.connect(dbconfig.config);

        const result = await pool.request()
            .input('Phone', sql.NVarChar(50), Phone)
            .query(`SELECT 
                        Customer_Code,
                        customer_name,
                        customer_Add1,
                        customer_Add2,
                        customer_Add3,
                        customer_Pin,
                        customer_Tel,
                        customer_eMail,
                        Location_code,
                        GSTNo,
                        State_code
                    FROM 
                        customermast
                    WHERE 
                        customer_Tel = @Phone`);

        const rows = result.recordset;

        if (rows.length > 0) {
            const data = rows.map(row => ({
                Customer_Code: row.Customer_Code,
                Customer_Name: row.customer_name,
                Customer_Add1: row.customer_Add1,
                Customer_Add2: row.customer_Add2,
                Customer_Add3: row.customer_Add3,
                Customer_Pin: row.customer_Pin,
                Customer_Tel: row.customer_Tel,
                Customer_Email: row.customer_eMail,
                Customer_City: row.Location_code,
                Customer_GSTNO: row.GSTNo,
                Customer_State_code: row.State_code
            }));

            return res.status(200).send({
                status: 0,
                message: "Data Found",
                count: data.length,
                data: data
            });
        } else {
            return res.status(200).send({
                status: 1,
                message: "Data Not Found",
                count: 0,
                data: []
            });
        }
    } catch (error) {
        console.error('Error in GetLoginCust:', error);
        return res.status(500).send({
            status: -1,
            message: `Server Error: ${error.message}`,
            count: 0,
            data: []
        });
    }
};

const GetVendor = async function (req, res) {
    try {
        const pool = await sql.connect(dbconfig.config);

        const result = await pool.request()
            .query(`SELECT Vendor_name, Vendor_Code, State_code 
                    FROM vendormast 
                    WHERE status = 'Active'`);

        const rows = result.recordset;

        if (rows.length > 0) {
            const data = rows.map(row => ({
                Vendor_Name: row.Vendor_name,
                Vendor_Code: row.Vendor_Code,
                Vendor_state_code: row.State_code
            }));

            return res.status(200).send({
                status: 0,
                message: "Record Found Succeed",
                count: data.length,
                data: data
            });
        } else {
            return res.status(200).send({
                status: 1,
                message: "Record Not Found",
                count: 0,
                data: []
            });
        }
    } catch (error) {
        console.error('Error in GetVendor:', error);
        return res.status(500).send({
            status: -1,
            message: `Server Error: ${error.message}`,
            count: 0,
            data: []
        });
    }
};

const PostVendorRate = async function (req, res) {
    try {
        const rate = req.body; // Assuming you pass { Origin, Dest, Mode_code, Weight } in POST body

        const pool = await sql.connect(dbconfig.config);

        const result = await pool.request()
            .input('Origin', sql.NVarChar(50), rate.Origin)
            .input('Dest', sql.NVarChar(50), rate.Dest)
            .input('Mode_code', sql.NVarChar(50), rate.Mode_code)
            .query(`SELECT 
                        r.vendor_code,
                        v.vendor_name,
                        v.state_code,
                        v.Logo,
                        m.mode_code,
                        r.RateperKg,
                        r.Amount as MinAMT,
                        r.Weight as MinWt,
                        r.EDD
                    FROM 
                        ratemaster r
                    JOIN vendormast v ON r.vendor_code = v.vendor_code
                    JOIN modemast m ON m.mode_code = r.mode_code
                    WHERE 
                        v.Status = 'Active'
                        AND r.orgin_code = @Origin
                        AND r.Destination_code = @Dest
                        AND r.mode_code = @Mode_code
                        AND GETDATE() BETWEEN r.active_date AND r.closing_date
                    GROUP BY 
                        r.vendor_code, v.vendor_name, v.state_code, v.Logo, m.mode_code, r.RateperKg, r.Amount, r.Weight, r.EDD`);

        const rows = result.recordset;

        const data = [];

        if (rows.length > 0) {
            for (let row of rows) {
                let RateperKG = parseFloat(row.RateperKg) || 0;
                let MinFreightWt = parseFloat(row.MinWt) || 0;
                let MinFreightAmt = parseFloat(row.MinAMT) || 0;
                let Amt = 0;
                let weight = parseFloat(rate.Weight) || 0;

                if (weight > MinFreightWt) {
                    // If weight has decimal part, round up
                    if (!Number.isInteger(weight)) {
                        weight = Math.floor(weight) + 1;
                    }
                    Amt = RateperKG * weight;
                    if (Amt < MinFreightAmt) Amt = MinFreightAmt;
                } else {
                    weight = MinFreightWt;
                    // If MinFreightWt has decimal part, round up
                    if (!Number.isInteger(weight)) {
                        weight = Math.floor(weight) + 1;
                    }
                    Amt = RateperKG * weight;
                    if (Amt < MinFreightAmt) Amt = MinFreightAmt;
                }

                data.push({
                    Mode: row.mode_code,
                    Vendor_Code: row.vendor_code,
                    VendorName: row.vendor_name,
                    Vendor_State: row.state_code,
                    Rate: parseFloat(RateperKG.toFixed(2)),
                    Amount: parseFloat(Amt.toFixed(2)),
                    Logo: row.Logo || ""
                });
            }

            return res.status(200).send({
                status: 0,
                message: "Record Found Succeed",
                count: data.length,
                data: data
            });
        } else {
            return res.status(200).send({
                status: 1,
                message: "Record Not Found",
                count: 0,
                data: []
            });
        }

    } catch (error) {
        console.error('Error in PostVendorRate:', error);
        return res.status(500).send({
            status: -1,
            message: `Server Error: ${error.message}`,
            count: 0,
            data: []
        });
    }
};

const postCharges = async (req, res) => {
  const post = req.body;

  let rate = {
    data: [{}],
    status: 0,
    message: '',
    count: 0
  };

  let weight = Math.max(post.Actual_Wt, post.VolWt);

  try {
    let pool = await sql.connect(dbconfig.config);

    // Query vendorChargesnew and ratemaster
    const result = await pool.request().query(`
      SELECT vc.AWB_Chg, vc.MinTransit_Insurance_Chg, vc.Transit_Insurance_Chg, vc.FOV_Chg_min, vc.FOV_Chg, vc.Fuel_Chg, vc.ODA_Chg_min,
             vc.ODA_Chg, vc.COF_Chg_min, vc.COF_Chg, vc.Pickup_Chg_min, vc.Pickup_Chg, vc.Delivery_Chg_min, vc.Delivery_Chg, vc.Loading_Chg_min, vc.Loading_Chg, vc.Unloading_Chg_min,
             vc.Unloading_Chg, vc.COD_Chg_min, vc.COD_Chg, vc.FOD_Chg_min, vc.FOD_Chg, vc.Handling_Chg_min, vc.Handling_Chg, vc.Packing_Chg_min, vc.Packing_Chg,
             vc.Warehousing_Chg_min, vc.Warehousing_Chg, vc.Demurrage_Chg_min, vc.Demurrage_Chg, vc.Shipment_Holding_Chg_min, vc.Shipment_Holding_Chg,
             vc.Mall_Delivery_Chg_min, vc.Mall_Delivery_Chg, vc.Time_Specific_Delivery_Chg_min, vc.Time_Specific_Delivery_Chg, vc.Appoiment_Delivery_Chg_min,
             vc.Appoiment_Delivery_Chg, vc.Special_Delivery_Chg_min, vc.Special_Delivery_Chg, vc.Order_Cancel_Chg_min, vc.Order_Cancel_Chg, vc.Address_Correction_Chg_min,
             vc.Address_Correction_Chg, vc.ReAttempt_Delivery_Chg_min, vc.ReAttempt_Delivery_Chg, vc.NDT_Chg_min, vc.NDT_Chg, vc.Union_Chg_min, vc.Union_Chg, vc.Other_Chg_min, vc.Other_Chg,
             rm.RatePerKG, rm.Amount as MinFreightAmt, rm.Weight as MinFreightWt
      FROM vendorChargesnew vc
      JOIN ratemaster rm ON vc.vendor_code = rm.vendor_code
      WHERE rm.orgin_code = '${post.Origin}'
        AND rm.destination_code = '${post.Dest}'
        AND rm.Vendor_code = '${post.Vendor_Code}'
        AND GETDATE() BETWEEN rm.Active_Date AND rm.Closing_Date
        AND rm.Mode_code = '${post.Mode}'
    `);

    if (result.recordset.length === 0) {
      return res.json({ status: 1, message: 'No charges found', count: 0, data: [] });
    }

    const row = result.recordset[0];

    // Consignee pin
    const consigneeResult = await pool.request().query(`
      SELECT consignee_pin AS pin FROM consigneemast WHERE consignee_code = '${post.Consignee_code}'
    `);
    const pin = consigneeResult.recordset[0]?.pin || '';

    // Serviceable check
    let Service = '';
    if (pin) {
      const serviceResult = await pool.request().query(`
        SELECT serviceable FROM pincodemast WHERE pincode = '${pin}'
      `);
      if (serviceResult.recordset.length >= 1) {
        Service = serviceResult.recordset[0].serviceable;
      }
    }

    // Freight calculations
    const MinFreightWt = parseFloat(row.MinFreightWt);
    if (weight < MinFreightWt) weight = MinFreightWt;

    const RatePerKG = parseFloat(row.RatePerKG);
    let Freight = RatePerKG * Math.ceil(weight);
    if (Freight < row.MinFreightAmt) Freight = row.MinFreightAmt;

    // Insurance, FOV, COF
    let TransInsCharges = 0, FOVCHG = 0, COFCHG = 0;
    if (post.InvoiceVal > 0) {
      TransInsCharges = (post.InvoiceVal * row.Transit_Insurance_Chg) / 100;
      if (TransInsCharges < row.MinTransit_Insurance_Chg) TransInsCharges = row.MinTransit_Insurance_Chg;

      FOVCHG = (post.InvoiceVal * row.FOV_Chg) / 100;
      if (FOVCHG < row.FOV_Chg_min) FOVCHG = row.FOV_Chg_min;

      COFCHG = (post.InvoiceVal * row.COF_Chg) / 100;
      if (COFCHG < row.COF_Chg_min) COFCHG = row.COF_Chg_min;
    }

    const FuelCHG = (Freight * row.Fuel_Chg) / 100;

    // ODA Charges
    let ODACHG = 0;
    if (Service === 'ODA') {
      ODACHG = Math.max(weight, row.ODA_Chg_min);
    }

    // Response data
    rate.data[0] = {
      RatePerKG: RatePerKG.toFixed(2),
      FreightAmt: Freight.toFixed(2),
      DcktCharges: parseFloat(row.AWB_Chg).toFixed(2),
      FOVCharges: FOVCHG.toFixed(2),
      FuelCharges: FuelCHG.toFixed(2),
      ODACharges: ODACHG.toFixed(2),
      COFCharges: COFCHG.toFixed(2),
      TransInsCharges: TransInsCharges.toFixed(2),
      TotalAmt: (
        Freight +
        parseFloat(row.AWB_Chg) +
        FOVCHG +
        FuelCHG +
        ODACHG
      ).toFixed(2)
    };

    rate.status = 0;
    rate.message = "Fetched Charges Successfully";
    rate.count = 1;

    res.json(rate);

  } catch (err) {
    console.error(err);
    rate.status = 1;
    rate.message = err.message;
    res.json(rate);
  }
};

const postOrder = async (req, res) => {
  const order = req.body;
  const response = {
    message: '',
    status: 0,
    count: 0,
    OrderNo: ''
  };

  try {
     let pool = await sql.connect(dbconfig.config);
    const transaction = new sql.Transaction(pool);
    await transaction.begin();
    const request = new sql.Request(transaction);

    // Get max orderno
    const resultOrderNo = await request.query("SELECT ISNULL(MAX(Orderno),10000) AS Orderno FROM pickupentry");
    let orderNo = resultOrderNo.recordset[0].Orderno + 1;

    // Check if stock is entered for vendor
    const resultStock = await request.query(`SELECT awbno FROM lrstock WHERE code='${order.Vendor_code}'`);
    if (resultStock.recordset.length === 0) {
      response.message = "Right Now,This vendor is not available in service";
      response.status = 1;
      response.count = 0;
      return res.json(response);
    }

    const awbno = resultStock.recordset[0].awbno;

    // Get bill details
    const billResult = await request.query(`
      SELECT SUBSTRING(l.location_code, 1, 3) + UPPER(SUBSTRING(v.vendor_code, 1, 3)) + CAST(v.usedBillNo AS VARCHAR(10)) AS BillNo,
             v.Vendor_Name, l.location_code, v.commission, v.usedBillNo, v.Vendor_MobNo1
      FROM vendormast v, locationmast l
      WHERE v.usedBillNo IS NOT NULL AND v.vendor_code='${order.Vendor_code}'
    `);

    const billData = billResult.recordset[0];
    const BillNo = billData.BillNo;
    const VendorPhoneNumber = billData.Vendor_MobNo1;
    const Vendor_Name = billData.Vendor_Name;
    const LocationCode = billData.location_code;
    const UserBill = billData.usedBillNo;
    const VendorCommision = parseFloat(billData.commission);

    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;
    const financialYearStart = currentMonth > 3 ? currentYear : currentYear - 1;
    const FinacialYr = (financialYearStart % 100).toString().padStart(2, '0') + ((financialYearStart + 1) % 100).toString().padStart(2, '0');
    const FullBillNo = BillNo + FinacialYr;

    const AmttoDeduct = (parseFloat(order.SubTotal) / 100) * VendorCommision;
    const Com_Amt = parseFloat(order.TotalAmt) - AmttoDeduct;

    if (order.TransactionType == 1) {
      const walletResult = await request.query(`SELECT WalletBalance, RedeemAmt, Customer_Name FROM CustomerMast WHERE Customer_Code='${order.Customer_COde}'`);
      if (walletResult.recordset.length === 0) {
        response.message = "Customer Not Registered";
        response.status = 0;
        response.count = 1;
        return res.json(response);
      }

      const wallet = walletResult.recordset[0];
      const bal = parseFloat(wallet.WalletBalance) - parseFloat(order.TotalAmt);
  
          if (bal < 0) {
        response.message = "Insufficient balance in wallet";
        response.status = 1;
        response.count = 0;
        return res.json(response);
      }

      const redeem = parseFloat(wallet.RedeemAmt) + parseFloat(order.TotalAmt);
      const Customer_Name = wallet.Customer_Name;

      // Insert PickupEntry
      await request.query(`
        INSERT INTO PickupEntry (OrderNo, Customer_code, Shipper_Name, Consignee_Name, TotalAmt, Awbno, Transaction_Type, Status)
        VALUES ('${orderNo}', '${order.Customer_COde}', '${order.Shipper_name}', '${order.Consignee_name}', '${order.TotalAmt}', '${awbno}', '${order.TransactionType}', 'OrderBooked')
      `);

      // Update lrstock awbno
      await request.query(`UPDATE lrstock SET awbno = awbno + 1 WHERE code='${order.Vendor_code}'`);

      // Update vendormast UsedBillNo
      if (UserBill != 0) {
        await request.query(`UPDATE vendormast SET UsedBillNo = UsedBillNo + 1 WHERE Vendor_code='${order.Vendor_code}'`);
      }

      // Update customer wallet
      await request.query(`UPDATE CustomerMast SET WalletBalance='${bal}', RedeemAmt='${rede}' WHERE Customer_Code='${order.Customer_COde}'`);

      await transaction.commit();

      response.message = "Data Saved Successfully";
      response.status = 0;
      response.count = 1;
      response.OrderNo = orderNo.toString();
      return res.json(response);
    } else {
      // For other TransactionType
      await request.query(`
        INSERT INTO PickupEntry (OrderNo, Customer_code, Shipper_Name, Consignee_Name, TotalAmt, Awbno, Transaction_Type, Status)
        VALUES ('${orderNo}', '${order.Customer_COde}', '${order.Shipper_name}', '${order.Consignee_name}', '${order.TotalAmt}', '${awbno}', '${order.TransactionType}', 'OrderBooked')
      `);

      await request.query(`UPDATE lrstock SET awbno = awbno + 1 WHERE code='${order.Vendor_code}'`);

      if (UserBill != 0) {
        await request.query(`UPDATE vendormast SET UsedBillNo = UsedBillNo + 1 WHERE Vendor_code='${order.Vendor_code}'`);
      }

      await transaction.commit();

      response.message = "Data Saved Successfully";
      response.status = 0;
      response.count = 1;
      response.OrderNo = orderNo.toString();
      return res.json(response);
    }

  } catch (err) {
    console.error(err);
    response.message = err.message;
    response.status = 1;
    response.count = 0;
    return res.json(response);
  }
};

const PostShipper = async function (req, res) {
    const shipper = req.body;
    let pool;

    try {
        pool = await sql.connect(dbconfig.config);

        // Get max ID
        const maxIdQuery = `SELECT ISNULL(MAX(ID), 0) AS id FROM Shippermast`;
        const maxIdResult = await pool.request().query(maxIdQuery);
        const Id = maxIdResult.recordset[0].id;

        // Get destination_code and state_code from pincodemast
        const pincodeQuery = `
            SELECT TOP 1 destination_code, state_code
            FROM pincodemast
            WHERE pincode = @pin
        `;
        const pincodeResult = await pool.request()
            .input('pin', sql.NVarChar(50), shipper.Pin)
            .query(pincodeQuery);

        let destination_code = "DUM";
        let state_code = "DUM";

        if (pincodeResult.recordset.length === 1) {
            destination_code = pincodeResult.recordset[0].destination_code;
            state_code = pincodeResult.recordset[0].state_code;
        }

        // Generate Shipper_code
        const ID = Id + 1;
        const shipperNamePart = shipper.Shipper_Name.substring(0, 3);
        const Shipper_code = ID + shipperNamePart;

        // Insert new shipper
        const insertQuery = `
            INSERT INTO [dbo].[ShipperMast]
            ([Shipper_code],[Shipper_Name],[Add1],[Add2],[Add3],
             [pin],[Location_Code],[State_code],[Email],[phone],
             [GSTNo], Customer_Code)
            VALUES (@shipper_code, @shipper_name, @add1, @add2, @add3,
                    @pin, @location_code, @state_code, @email, @phone,
                    @gstno, @customer_code)
        `;

        await pool.request()
            .input('shipper_code', sql.NVarChar(50), Shipper_code)
            .input('shipper_name', sql.NVarChar(100), shipper.Shipper_Name)
            .input('add1', sql.NVarChar(100), shipper.Add1)
            .input('add2', sql.NVarChar(100), shipper.Add2)
            .input('add3', sql.NVarChar(100), shipper.Add3)
            .input('pin', sql.NVarChar(10), shipper.Pin)
            .input('location_code', sql.NVarChar(50), destination_code)
            .input('state_code', sql.NVarChar(50), state_code)
            .input('email', sql.NVarChar(100), shipper.Email)
            .input('phone', sql.NVarChar(20), shipper.Mobile)
            .input('gstno', sql.NVarChar(50), shipper.GSTNO)
            .input('customer_code', sql.NVarChar(50), shipper.Customer_Code)
            .query(insertQuery);

        return res.send({
            message: "Data Saved Successfully",
            status: 0,
            count: 1
        });

    } catch (error) {
        console.error("PostShipper Error:", error);
        return res.status(500).send({
            message: error.message,
            status: 1,
            count: 0
        });
    } finally {
        if (pool) pool.close();
    }
};

const PostConsignee = async (req, res) => {
  try {
    const consignee = req.body;

    let pool = await sql.connect(dbconfig.config);

    // Get Max Ref_No
    const refResult = await pool
      .request()
      .query("SELECT ISNULL(MAX(Ref_No),0) AS Ref_No FROM ConsigneeMast");

    let Refno = refResult.recordset[0].Ref_No;

    // Get destination_code and state_code from pincodemast
    const destResult = await pool
      .request()
      .input("pin", sql.NVarChar(50), consignee.Pin)
      .query(
        "SELECT TOP 1 destination_code, state_code FROM pincodemast WHERE pincode = @pin"
      );

    let destination_code = "DUM";
    let State_code = "DUM";

    if (destResult.recordset.length === 1) {
      destination_code = destResult.recordset[0].destination_code;
      State_code = destResult.recordset[0].state_code;
    }

    let RefNo = Refno + 1;
    let Consignee_code =
      RefNo + consignee.Consignee_Name.substring(0, 3).toUpperCase();

    // Insert into ConsigneeMast
    const insertQuery = `
      INSERT INTO [dbo].[ConsigneeMast]
      ([Consignee_Code],[Consignee_Name],[Consignee_Add1],[Consignee_Add2],[Consignee_Add3],[Consignee_Pin],
      [Location_Code],[State_code],[Consignee_Email],[Consignee_Tel],[GSTNo],[Customer_Code])
      VALUES
      (@Consignee_code, @Consignee_Name, @Add1, @Add2, @Add3, @Pin, @Location_Code, @State_code,
       @Email, @Mobile, @GSTNO, @Customer_Code)
    `;

    await pool
      .request()
      .input("Consignee_code", sql.NVarChar(50), Consignee_code)
      .input("Consignee_Name", sql.NVarChar(200), consignee.Consignee_Name)
      .input("Add1", sql.NVarChar(200), consignee.Add1)
      .input("Add2", sql.NVarChar(200), consignee.Add2)
      .input("Add3", sql.NVarChar(200), consignee.Add3)
      .input("Pin", sql.NVarChar(50), consignee.Pin)
      .input("Location_Code", sql.NVarChar(50), destination_code)
      .input("State_code", sql.NVarChar(50), State_code)
      .input("Email", sql.NVarChar(100), consignee.Email)
      .input("Mobile", sql.NVarChar(50), consignee.Mobile)
      .input("GSTNO", sql.NVarChar(50), consignee.GSTNO)
      .input("Customer_Code", sql.NVarChar(50), consignee.Customer_Code)
      .query(insertQuery);

    res.status(200).send({
      message: "Data Saved Successfully",
      status: 0,
      count: 1,
    });
  } catch (error) {
    console.error("Error inserting consignee:", error);
    res.status(500).send({
      message: error.message,
      status: 1,
      count: 0,
    });
  }
};

const PostCustomer = async (req, res) => {
  const Customer = req.body;

  let response = {
    message: "",
    status: 1,
    count: 0,
    data: [
      {
        Customer_Code: ""
      }
    ]
  };

  try {
    let pool = await sql.connect(dbconfig.config);

    let result = await pool.request()
      .input("CUST_NAME", sql.NVarChar(200), Customer.Customer_Name)
      .input("CUST_ADD1", sql.NVarChar(200), Customer.Add1)
      .input("CUST_ADD2", sql.NVarChar(200), Customer.Add2)
      .input("CUST_ADD3", sql.NVarChar(200), Customer.Add3)
      .input("CUST_PIN", sql.NVarChar(50), Customer.Pin)
      .input("CUST_EMAIL", sql.NVarChar(100), Customer.Email)
      .input("CUST_TEL", sql.NVarChar(50), Customer.Mobile)
      .input("CUST_GST", sql.NVarChar(50), Customer.GSTNO)
      .input("USERNAME", sql.NVarChar(50), Customer.Username)
      .input("PASSWORD", sql.NVarChar(50), Customer.Password)
      .input("LOCATION_CODE", sql.NVarChar(50), Customer.City)
      .input("State_Name", sql.NVarChar(50), Customer.State)
      .output("IsError", sql.Int)
      .output("Message", sql.NVarChar(100))
      .output("customercode", sql.NVarChar(100))
      .execute("CustomerPost");

    let iserror = result.output.IsError;
    let message = result.output.Message;
    let customercode = result.output.customercode;

    if (iserror === 0) {
      response.message = message;
      response.status = 0;
      response.count = 1;
      response.data[0].Customer_Code = customercode;
    } else {
      response.message = message;
      response.status = 1;
      response.count = 0;
    }

    res.status(200).send(response);

  } catch (error) {
    console.error("Error in PostCustomer API:", error);
    res.status(500).send({
      message: error.message,
      status: 1,
      count: 0
    });
  }
};

const PostVolumetric = async (req, res) => {
  const vol = req.body;

  let response = {
    message: "",
    status: 1,
    count: 0,
    data: [
      {
        vol_wt: 0,
        chrarge_wt: 0,
        DivideBy: 0
      }
    ]
  };

  try {
    let pool = await sql.connect(dbconfig.config);

    // Fetch Vol_Calc and Calc from volumetric_calc table
    let result = await pool.request()
      .input("vendor_code", sql.NVarChar(50), vol.Vendor_Code)
      .input("mode_code", sql.NVarChar(50), vol.Mode_Code)
      .query("SELECT Vol_Calc, Calc FROM volumetric_calc WHERE vendor_code=@vendor_code AND mode_code=@mode_code");

    let divide = 0;
    let calc = 0;

    if (result.recordset.length > 0) {
      divide = result.recordset[0].Vol_Calc;
      calc = result.recordset[0].Calc;
    }

    let height = vol.Height;
    let length = vol.Length;
    let width = vol.Width;
    let vol_wt = 0;

    if (divide !== 0) {
      vol_wt = parseFloat((((height * length * width) / divide) * calc).toFixed(2));
    }

    if (vol_wt === 0) {
      response.message = "Record Not Found";
      response.status = 1;
      response.count = 0;
    } else {
      // Insert into PickupVolumetrice table
      await pool.request()
        .input("Length", sql.Decimal(18,2), length)
        .input("Width", sql.Decimal(18,2), width)
        .input("Height", sql.Decimal(18,2), height)
        .input("VolmetricWt", sql.Decimal(18,2), vol_wt)
        .query("INSERT INTO PickupVolumetrice (OrderNo, Length, Width, Height, VolmetricWt) " +
               "VALUES ((SELECT MAX(OrderNo) FROM PickupEntry), @Length, @Width, @Height, @VolmetricWt)");

      response.message = "Record Found Succeed";
      response.status = 0;
      response.count = 1;
      response.data[0].vol_wt = vol_wt;
      response.data[0].chrarge_wt = 0;
      response.data[0].DivideBy = divide;
    }

    res.status(200).send(response);

  } catch (error) {
    console.error("Error in PostVolumetric API:", error);
    res.status(500).send({
      message: error.message,
      status: 1,
      count: 0
    });
  }
};

const GetOTP = async (req, res) => {
  const { MobileNo } = req.query;

  let response = {
    message: "",
    status: 1,
    count: 0,
    data: [
      {
        otp: 0,
        MSG_ID: "NULL"
      }
    ],
    MobileNo: MobileNo
  };

  if (!MobileNo || MobileNo.length !== 10) {
    response.message = "Please Enter Valid Number";
    return res.status(400).send(response);
  }

  try {
    const otp = Math.floor(1000 + Math.random() * 9000);

    const msg = `Dear Customer, Your OTP for login is ${otp} valid for 2 minutes. Please do not share this OTP.\n \n Regards,\n3PL MANAGEMENT INDIA PRIVATE LIMITED \nEmail: marketing@3plindia.com`;

    const smsUrl = `https://kutility.org/app/smsapi/index.php?key=3632ADD00E2B00&campaign=13613&routeid=7&type=text&contacts=${MobileNo}&senderid=TPLMIL&msg=${encodeURIComponent(msg)}&template_id=1507166627394903407&pe_id=1501596440000054980`;

    // Send SMS
    const smsResponse = await axios.get(smsUrl);
    const msgr = smsResponse.data;
    const msg_id = msgr.split('/')[1].trim();

    // Connect to DB
    let pool = await sql.connect(dbconfig.config);

    // Check if MobileNo exists
    const checkResult = await pool.request()
      .input("MobileNo", sql.NVarChar(50), MobileNo)
      .query("SELECT ISNULL(MobileNo, '') AS MobileNo FROM OTPmast WHERE MobileNo = @MobileNo");

    if (checkResult.recordset.length > 0) {
      // Update OTP
      await pool.request()
        .input("otp", sql.Int, otp)
        .input("msg_id", sql.NVarChar(100), msg_id)
        .input("MobileNo", sql.NVarChar(50), MobileNo)
        .query("UPDATE OTPmast SET Otp = @otp, date = CONVERT(varchar, GETDATE(), 105), time = CONVERT(varchar, GETDATE(), 8), msg_ID = @msg_id WHERE MobileNo = @MobileNo");
    } else {
      // Insert OTP
      await pool.request()
        .input("MobileNo", sql.NVarChar(50), MobileNo)
        .input("otp", sql.Int, otp)
        .input("msg_id", sql.NVarChar(100), msg_id)
        .query("INSERT INTO OTPmast (MobileNo, Otp, date, time, msg_ID) VALUES (@MobileNo, @otp, CONVERT(varchar, GETDATE(), 105), CONVERT(varchar, GETDATE(), 8), @msg_id)");
    }

    response.message = "OTP Sent Successfully";
    response.status = 0;
    response.count = 1;
    response.data[0].otp = otp;
    response.data[0].MSG_ID = msg_id;

    return res.status(200).send(response);

  } catch (error) {
    console.error("GetOTP Error:", error);
    response.message = error.message;
    return res.status(500).send(response);
  }
};

const VerifyOTP = async (req, res) => {
  const { OTP, Msg_ID } = req.body; // assuming POST with JSON body

  let response = {
    status: 1,
    message: "Invalid OTP",
    count: 0
  };

  try {
    // if (!OTP || !Msg_ID) {
      if (!OTP) {
      response.message = "OTP and Msg_ID are required";
      return res.status(400).send(response);
    }

    let pool = await sql.connect(dbconfig.config);

    const result = await pool.request()
      .input("OTP", sql.Int, OTP)
      // .input("Msg_ID", sql.NVarChar(100), Msg_ID)
      // .query("SELECT TOP 1 otp FROM OtpMast WHERE Otp = @OTP AND Msg_ID = @Msg_ID ORDER BY otp DESC");

      .query("SELECT TOP 1 otp FROM OtpMast WHERE Otp = @OTP ORDER BY otp DESC");
    if (result.recordset.length > 0) {
      response.status = 0;
      response.message = "OTP Verified";
      response.count = 1;
    }

    return res.status(200).send(response);

  } catch (error) {
    console.error("VerifyOTP Error:", error);
    response.message = error.message;
    return res.status(500).send(response);
  }
};

const GetTrackResult = async (req, res) => {
  const { awbno } = req.query; // assuming GET with query parameter

  let response = {
    status: 1,
    message: "Record Not Found",
    count: 0,
    data: []
  };

  if (!awbno) {
    response.message = "awbno is required";
    return res.status(400).send(response);
  }

  try {
    let pool = await sql.connect(dbconfig.config);

    const strQuery = `
      SELECT e.awbno, ISNULL(c.Customer_SMS,0) Customer_SMS, e.BookDate, e.Consignee_name, e.SenderRef, d.destination_Name,
             do.destination_name Origin_name, e.DelvDt, e.DelvTime, e.RecvName, e.Remark, e.Sign, e.VolumetricWt, e.T_Flag, e.SignImage, e.PodImage,
             p.Product_Name, e.TelNo, e.Customer_Code, c.Customer_Name, e.Qty, e.Status, e.ActualWt, e.VendorAwbNo1
      FROM entrymast e
      LEFT JOIN DestinationMast d ON e.destination_code = d.destination_code
      LEFT JOIN DestinationMast do ON e.origin_code = do.destination_code
      LEFT JOIN ProductMast p ON e.Product_Code = p.Product_Code
      LEFT JOIN CustomerMast c ON e.Customer_Code = c.Customer_Code
      WHERE e.awbno = @awbno
      ORDER BY e.DelvDt DESC, e.DelvTime DESC
    `;

    const result = await pool.request()
      .input("awbno", sql.NVarChar(50), awbno)
      .query(strQuery);

    if (result.recordset.length === 0) {
      return res.status(404).send(response);
    }

    const row = result.recordset[0];

    const dataItem = {
      AWBNo: row.awbno,
      BookingDate: row.BookDate ? new Date(row.BookDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-",
      Consignee: row.Consignee_name || "-",
      CustomerCode: row.Customer_Code || "-",
      Consignor: row.Customer_Name || "-",
      Destination: row.destination_Name || "-",
      Origin: row.Origin_name || "-",
      Qty: row.Qty !== null ? row.Qty.toString() : "-",
      Status: row.Status || "-",
      Weight: row.ActualWt !== null ? row.ActualWt.toString() : "-",
      Volumetric: row.VolumetricWt !== null ? row.VolumetricWt.toString() : "-",
      DeliveryDate: row.DelvDt || "-",
      DeliveryTime: row.DelvTime || "-",
      ReceiverName: row.RecvName || "-",
      Remarks: row.Remark || "-",
      Client: row.T_Flag || "-",
      Product: row.Product_Name || "-",
      Signatory: row.Sign || "-",
      TelNo: row.TelNo || "-",
      VendorAwbno: row.VendorAwbNo1 || "-",
      CustomerSms: row.Customer_SMS,
      SignImage: row.SignImage || "-",
      PodImage: row.PodImage || "-",
      POD: []
    };

    // Fetch POD details
    const podQuery = `
      SELECT Awbno, DelvDt, DelvTime, Destination_Code, Destination_Name, Remark, Status
      FROM TempPOdEntry
      WHERE Awbno = @awbno
    `;

    const podResult = await pool.request()
      .input("awbno", sql.NVarChar(50), awbno)
      .query(podQuery);

    dataItem.POD = podResult.recordset.map(pod => ({
      Location: pod.Destination_Name || "-",
      Status: pod.Remark || "-",
      TimeStamp: pod.DelvDt || "-",
      PODTime: pod.DelvTime || "-"
    }));

    response.status = 0;
    response.message = "Record Found";
    response.count = 1;
    response.data.push(dataItem);

    return res.status(200).send(response);

  } catch (error) {
    console.error("GetTrackResult Error:", error);
    response.message = error.message;
    return res.status(500).send(response);
  }
};

const GetDashboard = async (req, res) => {
  const { Cust_Code } = req.query; // Assuming GET with query parameter

  let response = {
    status: 1,
    message: "Data Not Found",
    count: 0,
    data: []
  };

  if (!Cust_Code) {
    response.message = "Cust_Code is required";
    return res.status(400).send(response);
  }

  try {
    let pool = await sql.connect(dbconfig.config);

    const strQuery = `
      SELECT 
        COUNT(CASE WHEN status IN ('Pending', 'Undelivered') THEN 1 ELSE NULL END) AS Undelivered,
        COUNT(CASE WHEN status = 'RTO' THEN 1 ELSE NULL END) AS RTO,
        COUNT(CASE WHEN status = 'Delivered' THEN 1 ELSE NULL END) AS Delivered,
        COUNT(CASE WHEN status = 'IntranSit' THEN 1 ELSE NULL END) AS Intransit
      FROM Entrymast
      WHERE Customer_code = @Cust_Code
    `;

    const result = await pool.request()
      .input("Cust_Code", sql.NVarChar(50), Cust_Code)
      .query(strQuery);

    const row = result.recordset[0];

    const dataItem = {
      DELIVERED: row.Delivered || 0,
      RTO: row.RTO || 0,
      UNDELIVERED: row.Undelivered || 0,
      INTRANSIT: row.Intransit || 0
    };

    response.data.push(dataItem);
    response.status = 0;
    response.message = "Data Found";
    response.count = 1;

    return res.status(200).send(response);

  } catch (error) {
    console.error("GetDashboard Error:", error);
    response.message = error.message;
    return res.status(500).send(response);
  }
};

const GetDashboardV = async (req, res) => {
  const { Vendor_code } = req.query; // Assuming GET with query parameter

  let response = {
    status: 1,
    message: "Data Not Found",
    count: 0,
    data: []
  };

  if (!Vendor_code) {
    response.message = "Vendor_code is required";
    return res.status(400).send(response);
  }

  try {
    let pool = await sql.connect(dbconfig.config);

    const strQuery = `
      SELECT 
        COUNT(*) AS TotalSales,
        COUNT(CASE WHEN status = 'Delivered' THEN 1 ELSE NULL END) AS Delivered,
        COUNT(CASE WHEN status = 'IntranSit' THEN 1 ELSE NULL END) AS Intransit
      FROM Entrymast
      WHERE Vendor_code1 = @Vendor_code
    `;

    const result = await pool.request()
      .input("Vendor_code", sql.NVarChar(50), Vendor_code)
      .query(strQuery);

    const row = result.recordset[0];

    const dataItem = {
      DELIVERED: row.Delivered || 0,
      TotalSales: row.TotalSales || 0,
      INTRANSIT: row.Intransit || 0
    };

    response.data.push(dataItem);
    response.status = 0;
    response.message = "Data Found";
    response.count = 1;

    return res.status(200).send(response);

  } catch (error) {
    console.error("GetDashboardV Error:", error);
    response.message = error.message;
    return res.status(500).send(response);
  }
};

const GetIntransitC = async (req, res) => {
  const { Cust_code } = req.query; // Assuming GET method with query parameter

  let response = {
    status: 1,
    message: "Data Not Found",
    count: 0,
    data: []
  };

  if (!Cust_code) {
    response.message = "Cust_code is required";
    return res.status(400).json(response);
  }

  try {
    let pool = await sql.connect(dbconfig.config);

    const query = `
      SELECT 
        e.Bookdate,
        e.awbno,
        p.orderno,
        c.Customer_name,
        e.status,
        e.recvName,
        e.remark
      FROM entrymast e
      INNER JOIN pickupentry p ON p.awbno = e.awbno
      JOIN customermast c ON e.customer_code = c.customer_code
      WHERE e.status = 'InTransit' AND e.customer_code = @Cust_code
    `;

    const result = await pool.request()
      .input("Cust_code", sql.NVarChar(50), Cust_code)
      .query(query);

    const records = result.recordset;

    if (records.length > 0) {
      const intransitData = records.map(row => ({
        Bookdate: row.Bookdate,
        Awbno: row.awbno,
        OrderNo: row.orderno,
        Consignor: row.Customer_name,
        Status: row.status,
        RecvName: row.recvName,
        remark: row.remark
      }));

      response.data = intransitData;
      response.status = 0;
      response.message = "Data Found";
      response.count = records.length;
    }

    return res.status(200).json(response);

  } catch (error) {
    console.error("GetIntransitC Error:", error);
    response.message = error.message;
    return res.status(500).json(response);
  }
};

const GetDeliveredC = async (req, res) => {
  const { Cust_code } = req.query; // Assuming GET request with query param

  let response = {
    status: 1,
    message: "Data Not Found",
    count: 0,
    data: []
  };

  if (!Cust_code) {
    response.message = "Cust_code is required";
    return res.status(400).json(response);
  }

  try {
    let pool = await sql.connect(dbconfig.config);

    const query = `
      SELECT 
        e.Bookdate,
        e.awbno,
        p.orderno,
        c.Customer_name,
        e.status,
        e.recvName,
        e.remark,
        e.delvdt
      FROM entrymast e
      INNER JOIN pickupentry p ON p.awbno = e.awbno
      JOIN customermast c ON e.customer_code = c.customer_code
      WHERE e.status = 'Delivered' AND e.customer_code = @Cust_code
    `;

    const result = await pool.request()
      .input("Cust_code", sql.NVarChar(50), Cust_code)
      .query(query);

    const records = result.recordset;

    if (records.length > 0) {
      const deliveredData = records.map(row => ({
        Bookdate: row.Bookdate,
        Awbno: row.awbno,
        OrderNo: row.orderno,
        Consignor: row.Customer_name,
        Status: row.status,
        statusDt: row.delvdt,
        RecvName: row.recvName,
        remark: row.remark
      }));

      response.status = 0;
      response.message = "Data Found";
      response.count = records.length;
      response.data = deliveredData;
    }

    return res.status(200).json(response);

  } catch (error) {
    console.error("GetDeliveredC Error:", error);
    response.message = error.message;
    return res.status(500).json(response);
  }
};

const GetUnDeliveredC = async (req, res) => {
  const { Cust_code } = req.query; // Assuming GET request with query param

  let response = {
    status: 1,
    message: "Data Not Found",
    count: 0,
    data: []
  };

  if (!Cust_code) {
    response.message = "Cust_code is required";
    return res.status(400).json(response);
  }

  try {
    let pool = await sql.connect(dbconfig.config);

    const query = `
      SELECT 
        e.Bookdate,
        e.awbno,
        p.orderno,
        c.Customer_name,
        e.status,
        e.recvName,
        e.remark
      FROM entrymast e
      INNER JOIN pickupentry p ON p.awbno = e.awbno
      JOIN customermast c ON e.customer_code = c.customer_code
      WHERE e.status = 'Undelivered' AND e.Customer_code = @Cust_code
    `;

    const result = await pool.request()
      .input("Cust_code", sql.NVarChar(50), Cust_code)
      .query(query);

    const records = result.recordset;

    if (records.length > 0) {
      const undeliveredData = records.map(row => ({
        Bookdate: row.Bookdate,
        Awbno: row.awbno,
        OrderNo: row.orderno,
        Consignor: row.Customer_name,
        Status: row.status,
        RecvName: row.recvName,
        remark: row.remark
      }));

      response.status = 0;
      response.message = "Data Found";
      response.count = records.length;
      response.data = undeliveredData;
    }

    return res.status(200).json(response);

  } catch (error) {
    console.error("GetUnDeliveredC Error:", error);
    response.message = error.message;
    return res.status(500).json(response);
  }
};

const GetIntransit = async (req, res) => {
  let response = {
    status: 1,
    message: "Data Not Found",
    count: 0,
    data: []
  };

  try {
    let pool = await sql.connect(dbconfig.config);

    const query = `
      SELECT 
        e.Bookdate,
        e.awbno,
        p.orderno,
        c.Customer_name,
        e.status,
        e.recvName,
        e.remark
      FROM entrymast e
      INNER JOIN pickupentry p ON p.awbno = e.awbno
      JOIN customermast c ON e.customer_code = c.customer_code
      WHERE e.status = 'InTransit'
    `;

    const result = await pool.request().query(query);
    const records = result.recordset;

    if (records.length > 0) {
      const intransitData = records.map(row => ({
        Bookdate: row.Bookdate,
        Awbno: row.awbno,
        OrderNo: row.orderno,
        Consignor: row.Customer_name,
        Status: row.status,
        RecvName: row.recvName,
        remark: row.remark
      }));

      response.status = 0;
      response.message = "Data Found";
      response.count = records.length;
      response.data = intransitData;
    }

    return res.status(200).json(response);

  } catch (error) {
    console.error("GetIntransit Error:", error);
    response.message = error.message;
    return res.status(500).json(response);
  }
};

const GetDelivered = async (req, res) => {
  let response = {
    status: 1,
    message: "Data Not Found",
    count: 0,
    data: []
  };

  try {
    let pool = await sql.connect(dbconfig.config);

    const query = `
      SELECT 
        e.Bookdate,
        e.awbno,
        p.orderno,
        c.Customer_name,
        e.status,
        e.recvName,
        e.remark,
        e.delvdt
      FROM entrymast e
      INNER JOIN pickupentry p ON p.awbno = e.awbno
      JOIN customermast c ON e.customer_code = c.customer_code
      WHERE e.status = 'Delivered'
    `;

    const result = await pool.request().query(query);
    const records = result.recordset;

    if (records.length > 0) {
      const deliveredData = records.map(row => ({
        Bookdate: row.Bookdate,
        Awbno: row.awbno,
        OrderNo: row.orderno,
        Consignor: row.Customer_name,
        Status: row.status,
        statusDt: row.delvdt,
        RecvName: row.recvName,
        remark: row.remark
      }));

      response.status = 0;
      response.message = "Data Found";
      response.count = records.length;
      response.data = deliveredData;
    }

    return res.status(200).json(response);

  } catch (error) {
    console.error("GetDelivered Error:", error);
    response.message = error.message;
    return res.status(500).json(response);
  }
};

const GetUnDelivered = async (req, res) => {
  let response = {
    status: 1,
    message: "Data Not Found",
    count: 0,
    data: []
  };

  try {
    let pool = await sql.connect(dbconfig.config);

    const query = `
      SELECT 
        e.Bookdate,
        e.awbno,
        p.orderno,
        c.Customer_name,
        e.status,
        e.recvName,
        e.remark
      FROM entrymast e
      INNER JOIN pickupentry p ON p.awbno = e.awbno
      JOIN customermast c ON e.customer_code = c.customer_code
      WHERE e.status = 'Undelivered'
    `;

    const result = await pool.request().query(query);
    const records = result.recordset;

    if (records.length > 0) {
      const undeliveredData = records.map(row => ({
        Bookdate: row.Bookdate,
        Awbno: row.awbno,
        OrderNo: row.orderno,
        Consignor: row.Customer_name,
        Status: row.status,
        RecvName: row.recvName,
        remark: row.remark
      }));

      response.status = 0;
      response.message = "Data Found";
      response.count = records.length;
      response.data = undeliveredData;
    }

    return res.status(200).json(response);

  } catch (error) {
    console.error("GetUnDelivered Error:", error);
    response.message = error.message;
    return res.status(500).json(response);
  }
};

const getOrderHistory = async (req, res) => {
    const { Cust_code } = req.query; // Assuming GET request with query parameter

    try {
        let pool = await sql.connect(dbconfig);

        const strQuery = `
            SELECT p.customer_code, p.orderno, p.bookdate, p.shipper_name, p.consignee_name, p.totalamt, p.Awbno,
                   d.destination_name AS Origin_name, dd.destination_name AS Destination_name, p.Status 
            FROM pickupentry p 
            INNER JOIN destinationmast d ON d.destination_code = p.origin_code 
            INNER JOIN destinationmast dd ON dd.destination_code = p.destination_code  
            WHERE p.Customer_code = @Cust_code 
            ORDER BY p.orderno DESC
        `;

        const result = await pool.request()
            .input('Cust_code', sql.NVarChar, Cust_code)
            .query(strQuery);

        const rows = result.recordset;

        if (rows.length > 0) {
            const data = rows.map(row => ({
                Customer_code: row.customer_code,
                Order_No: row.orderno,
                Bookdate: row.bookdate,
                ShipperName: row.shipper_name,
                ConsigneeName: row.consignee_name,
                TotalAmount: row.totalamt,
                Origin: row.Origin_name,
                Destination: row.Destination_name,
                Status: row.Status,
                Awbno: row.Awbno
            }));

            res.json({
                status: 0,
                message: 'Data Found',
                count: data.length,
                data: data
            });
        } else {
            res.json({
                status: 1,
                message: 'Data Not Found',
                count: 0,
                data: []
            });
        }

    } catch (err) {
        console.error(err);
        res.status(500).json({
            status: -1,
            message: 'Internal Server Error',
            error: err.message
        });
    }
};

const getPayDetail = async (req, res) => {
    const { Cust_Code } = req.query; // Assuming GET request with query param

    try {
        let pool = await sql.connect(dbconfig);

        const strQuery = `
            SELECT WalletBalance, RedeemAmt
            FROM CustomerMast
            WHERE Customer_code = @Cust_Code
        `;

        const result = await pool.request()
            .input('Cust_Code', sql.NVarChar, Cust_Code)
            .query(strQuery);

        const rows = result.recordset;

        const wal = {};

        if (rows.length > 0) {
            const data = rows.map(row => ({
                WalletAmt: parseFloat(parseFloat(row.WalletBalance).toFixed(2)),
                RedeemAmt: parseFloat(parseFloat(row.RedeemAmt).toFixed(2))
            }));

            wal.status = 0;
            wal.message = 'Data Found';
            wal.count = data.length;
            wal.data = data;
        } else {
            wal.status = 1;
            wal.message = 'Data Not Found';
            wal.count = 0;
            wal.data = [{
                WalletAmt: 0,
                RedeemAmt: 0
            }];
        }

        res.json(wal);

    } catch (err) {
        console.error(err);
        res.status(500).json({
            status: -1,
            message: 'Internal Server Error',
            error: err.message
        });
    }
};

const getTransactionHistory = async (req, res) => {
    const { Cust_code } = req.query; // Assuming GET request with query parameter

    try {
        let pool = await sql.connect(dbconfig);

        const strQuery = `
            SELECT [Customer_code], [OrderNo], [TransactionID], [TransactionType], [TransactionAmt], [TransactionStatus], [TransactionDate]
            FROM paymenttrans
            WHERE Customer_code = @Cust_code
            ORDER BY OrderNo DESC
        `;

        const result = await pool.request()
            .input('Cust_code', sql.NVarChar, Cust_code)
            .query(strQuery);

        const rows = result.recordset;

        const transaction = {};

        if (rows.length > 0) {
            const data = rows.map(row => ({
                Customer_code: row.Customer_code,
                Order_No: row.OrderNo,
                TransactionID: row.TransactionID,
                TransactionType: row.TransactionType,
                TransactionStatus: row.TransactionStatus,
                TransactionAmt: row.TransactionAmt,
                TransactionDate: row.TransactionDate
            }));

            transaction.status = 0;
            transaction.message = 'Data Found';
            transaction.count = data.length;
            transaction.data = data;

        } else {
            transaction.status = 1;
            transaction.message = 'Data Not Found';
            transaction.count = 0;
            transaction.data = [];
        }

        res.json(transaction);

    } catch (err) {
        console.error(err);
        res.status(500).json({
            status: -1,
            message: 'Internal Server Error',
            error: err.message
        });
    }
};
//test panding
const postTransaction = async (req, res) => {
    const trans = req.body; // POST body input

    const response = {};
    let bal = 0;
    let redeem = 0;

    try {
        let pool = await sql.connect(dbconfig);

        // 1. Get WalletBalance and RedeemAmt
        const balanceResult = await pool.request()
            .input('Customer_code', sql.NVarChar, trans.Customer_code)
            .query(`
                SELECT ISNULL(WalletBalance, 0) AS WalletBalance, ISNULL(RedeemAmt, 0) AS RedeemAmt
                FROM CustomerMAst
                WHERE Customer_Code = @Customer_code
            `);

        if (balanceResult.recordset.length > 0) {
            const row = balanceResult.recordset[0];
            bal = parseFloat(row.WalletBalance);
            redeem = parseFloat(row.RedeemAmt);
        }

        // 2. Handle transaction types
        if (trans.TransactionType === "1") { // Order Booking
            const wallet = bal - parseFloat(trans.TransactionAmt);
            const red = redeem + parseFloat(trans.TransactionAmt);

            await pool.request()
                .input('wallet', sql.Decimal(18,2), wallet)
                .input('redeem', sql.Decimal(18,2), red)
                .input('Customer_code', sql.NVarChar, trans.Customer_code)
                .query(`
                    UPDATE CustomerMAst
                    SET WalletBalance = @wallet, RedeemAmt = @redeem
                    WHERE Customer_code = @Customer_code
                `);

        } else if (trans.TransactionType === "2") { // Wallet Addition
            const wallet = bal + parseFloat(trans.TransactionAmt);

            await pool.request()
                .input('wallet', sql.Decimal(18,2), wallet)
                .input('Customer_code', sql.NVarChar, trans.Customer_code)
                .query(`
                    UPDATE CustomerMAst
                    SET WalletBalance = @wallet
                    WHERE Customer_code = @Customer_code
                `);
        }

        // 3. Insert into PaymentTrans (for all types)
        await pool.request()
            .input('Customer_code', sql.NVarChar, trans.Customer_code)
            .input('OrderNo', sql.NVarChar, trans.Order_No)
            .input('TransactionID', sql.NVarChar, trans.transactionid)
            .input('TransactionType', sql.NVarChar, trans.TransactionType)
            .input('TransactionAmt', sql.Decimal(18,2), trans.TransactionAmt)
            .input('TransactionStatus', sql.NVarChar, trans.TransactionStatus)
            .query(`
                INSERT INTO PaymentTrans 
                ([Customer_code],[OrderNo],[TransactionID],[TransactionType],[TransactionAmt],[TransactionStatus],[TransactionDate])
                VALUES (@Customer_code, @OrderNo, @TransactionID, @TransactionType, @TransactionAmt, @TransactionStatus, GETDATE())
            `);

        response.message = "Data Saved Successfully";
        response.status = 0;
        response.count = 1;

        res.json(response);

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: err.message,
            status: 1,
            count: 0
        });
    }
};

const postTransactionC = async (req, res) => {
    const trans = req.body; // POST body input

    const response = {};
    let bal = 0;
    let redeem = 0;

    try {
      // let pool = sql
        let pool = await sql.connect(dbconfig);

        // 1. Get WalletBalance and RedeemAmt
        const balanceResult = await pool.request()
            .input('Customer_code', sql.NVarChar, trans.Customer_code)
            .query(`
                SELECT ISNULL(WalletBalance, 0) AS WalletBalance, ISNULL(RedeemAmt, 0) AS RedeemAmt
                FROM CustomerMAst
                WHERE Customer_Code = @Customer_code
            `);

        if (balanceResult.recordset.length > 0) {
            const row = balanceResult.recordset[0];
            bal = parseFloat(row.WalletBalance);
            redeem = parseFloat(row.RedeemAmt);
        }

        const AMOUNT = parseFloat(trans.TransactionAmt);
        const finAmt = AMOUNT / 100;

        if (trans.TransactionType === "1") { // Order Booking
            const wallet = bal - AMOUNT;
            const red = redeem + AMOUNT;
            console.log('wallet--', wallet);
            console.log('red--', red);

            // Update CustomerMAst
            await pool.request()
                .input('wallet', sql.Decimal(18,2), wallet)
                .input('redeem', sql.Decimal(18,2), red)
                .input('Customer_code', sql.NVarChar, trans.Customer_code)
                .query(`
                    UPDATE CustomerMAst
                    SET WalletBalance = @wallet, RedeemAmt = @redeem
                    WHERE Customer_code = @Customer_code
                `);

            // Insert PaymentTrans
            await pool.request()
                .input('Customer_code', sql.NVarChar, trans.Customer_code)
                .input('OrderNo', sql.NVarChar, trans.Order_No)
                .input('TransactionID', sql.NVarChar, trans.transactionid)
                .input('TransactionType', sql.NVarChar, trans.TransactionType)
                .input('TransactionAmt', sql.Decimal(18,2), AMOUNT)
                .input('TransactionStatus', sql.NVarChar, trans.TransactionStatus)
                .query(`
                    INSERT INTO PaymentTrans 
                    ([Customer_code],[OrderNo],[TransactionID],[TransactionType],[TransactionAmt],[TransactionStatus],[TransactionDate])
                    VALUES (@Customer_code, @OrderNo, @TransactionID, @TransactionType, @TransactionAmt, @TransactionStatus, GETDATE())
                `);

            response.message = "Data Saved Successfully";
            response.status = 0;
            response.count = 1;

        } else if (trans.TransactionType === "2") { // Wallet Addition
            const wallet = bal + finAmt;

            // Update CustomerMAst
            await pool.request()
                .input('wallet', sql.Decimal(18,2), wallet)
                .input('Customer_code', sql.NVarChar, trans.Customer_code)
                .query(`
                    UPDATE CustomerMAst
                    SET WalletBalance = @wallet
                    WHERE Customer_code = @Customer_code
                `);

            // Insert PaymentTrans
            await pool.request()
                .input('Customer_code', sql.NVarChar, trans.Customer_code)
                .input('OrderNo', sql.NVarChar, trans.Order_No)
                .input('TransactionID', sql.NVarChar, trans.transactionid)
                .input('TransactionType', sql.NVarChar, trans.TransactionType)
                .input('TransactionAmt', sql.Decimal(18,2), finAmt)
                .input('TransactionStatus', sql.NVarChar, trans.TransactionStatus)
                .query(`
                    INSERT INTO PaymentTrans 
                    ([Customer_code],[OrderNo],[TransactionID],[TransactionType],[TransactionAmt],[TransactionStatus],[TransactionDate])
                    VALUES (@Customer_code, @OrderNo, @TransactionID, @TransactionType, @TransactionAmt, @TransactionStatus, GETDATE())
                `);

            response.message = "Data Saved Successfully";
            response.status = 0;
            response.count = 1;

        } else { // Other TransactionTypes

            // Insert PaymentTrans
            await pool.request()
                .input('Customer_code', sql.NVarChar, trans.Customer_code)
                .input('OrderNo', sql.NVarChar, trans.Order_No)
                .input('TransactionID', sql.NVarChar, trans.transactionid)
                .input('TransactionType', sql.NVarChar, trans.TransactionType)
                .input('TransactionAmt', sql.Decimal(18,2), AMOUNT)
                .input('TransactionStatus', sql.NVarChar, trans.TransactionStatus)
                .query(`
                    INSERT INTO PaymentTrans 
                    ([Customer_code],[OrderNo],[TransactionID],[TransactionType],[TransactionAmt],[TransactionStatus],[TransactionDate])
                    VALUES (@Customer_code, @OrderNo, @TransactionID, @TransactionType, @TransactionAmt, @TransactionStatus, GETDATE())
                `);

            response.message = "Data Saved Successfully";
            response.status = 0;
            response.count = 1;
        }

        res.json(response);

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: err.message,
            status: 1,
            count: 0
        });
    }
};

const getCheckCompanyCode = async (req, res) => {
    const { Company_Code } = req.query; // Assuming GET request with query parameter

    try {
        let pool = await sql.connect(dbconfig);

        const strQuery = `
            SELECT vendor_name, vendor_code
            FROM vendormast
            WHERE vendor_code = @Company_Code
        `;

        const result = await pool.request()
            .input('Company_Code', sql.NVarChar, Company_Code)
            .query(strQuery);

        const rows = result.recordset;

        const wal = {};

        if (rows.length > 0) {
            const data = rows.map(row => ({
                Vendor_Name: row.vendor_name,
                Vendor_Code: row.vendor_code
            }));

            wal.status = 0;
            wal.message = 'Data Found';
            wal.count = data.length;
            wal.data = data;
        } else {
            wal.status = 1;
            wal.message = 'Invalid Company Code';
            wal.count = 0;
            wal.data = [];
        }

        res.json(wal);

    } catch (err) {
        console.error(err);
        res.status(500).json({
            status: -1,
            message: 'Internal Server Error',
            error: err.message
        });
    }
};

const saveImage = (base64, vendorName, folder) => {
    if (!base64) return '';
    const buffer = Buffer.from(base64.replace(/^data:image\/\w+;base64,/, ''), 'base64');
    const dir = `C:/inetpub/vhosts/3plindia.com/httpdocs/3PL//ThreePLVendorLogo//${folder}`;
    const fileName = `${vendorName}.jpeg`;
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const filePath = `${dir}/${fileName}`;
    fs.writeFileSync(filePath, buffer);
    return `https://3plindia.com/3PL/${folder}/${fileName}`;
};

const VendorRegister = async (req, res) => {
    const vendor = req.body;

    try {
        const pool = await sql.connect(config);

        const logoUrl = saveImage(vendor.logo, vendor.Vendor_Name, 'ThreePLVendorLogo');
        const chequeUrl = saveImage(vendor.ChequeImg, vendor.Vendor_Name + '_cheque', 'ThreePLChequeImages');

        await pool.request()
            .input('Vendor_Name', sql.NVarChar, vendor.Vendor_Name)
            .input('Vendor_CName', sql.NVarChar, vendor.Vendor_CName)
            .input('Vendor_Add1', sql.NVarChar, vendor.Vendor_Add1)
            .input('Vendor_Add2', sql.NVarChar, vendor.Vendor_Add2)
            .input('Vendor_Add3', sql.NVarChar, vendor.Vendor_Add3)
            .input('Vendor_Pin', sql.NVarChar, vendor.Vendor_Pin)
            .input('Vendor_Tel', sql.NVarChar, vendor.Vendor_Tel)
            .input('Vendor_eMail', sql.NVarChar, vendor.Vendor_eMail)
            .input('Vendor_Web', sql.NVarChar, vendor.Vendor_Web)
            .input('Vendor_Fuel', sql.Decimal(10, 2), vendor.Vendor_Fuel)
            .input('Vendor_MobNo1', sql.NVarChar, vendor.Vendor_MobNo1)
            .input('Vendor_MobNo2', sql.NVarChar, vendor.Vendor_MobNo2)
            .input('sms', sql.Bit, vendor.sms === '1' || vendor.sms === true)
            .input('Mail', sql.Bit, vendor.Mail === '1' || vendor.Mail === true)
            .input('fax', sql.Bit, vendor.fax === '1' || vendor.fax === true)
            .input('GST', sql.NVarChar, vendor.GST)
            .input('GSTPer', sql.Decimal(10, 2), vendor.GSTPer)
            .input('logo', sql.NVarChar(sql.MAX), logoUrl)
            .input('Location_Code', sql.NVarChar, vendor.Location_Code)
            .input('State_Code', sql.NVarChar, vendor.State_Code)
            .input('Country_Code', sql.NVarChar, vendor.Country_Code)
            .input('Username', sql.NVarChar, vendor.Username)
            .input('Password', sql.NVarChar, vendor.Password)
            .input('TAndCAgree', sql.Bit, vendor.TAndCAgree === '1' || vendor.TAndCAgree === true || vendor.TAndCAgree === 'Yes')
            .input('StartInvoiceNo', sql.NVarChar, vendor.StartInvoiceNo)
            .input('AccountNumber', sql.NVarChar, vendor.AccountNumber)
            .input('AccountHolderName', sql.NVarChar, vendor.AccountHolderName)
            .input('IFSC_Code', sql.NVarChar, vendor.IFSC_Code)
            .input('BankName', sql.NVarChar, vendor.BankName)
            .input('ChequeImg', sql.NVarChar(sql.MAX), chequeUrl)
            .execute('Sp_CreateVendore');

        res.json({ status: 0, message: 'Vendor registered successfully', count: 1 });
    } catch (err) {
        res.status(500).json({ status: 1, message: err.message, count: 0 });
    }
};

const getPickupBoyList = async (req, res) => {
  const Vendor_code = req.query.Vendor_code;
  const response = {
    PickupBoyList: [],
    IsError: 0,
    Message: "",
    Count: 0
  };

  if (!Vendor_code) {
    response.IsError = 1;
    response.Message = "Vendor_code is required";
    return res.json(response);
  }

  try {
    const pool = await sql.connect(dbconfig);

    const result = await pool.request()
      .input("Vendor_code", sql.NVarChar, Vendor_code)
      .query(`
        SELECT Employee_Code, Employee_Name, Username
        FROM EmployeeMast
        WHERE Vendor_code = @Vendor_code
      `);

    const rows = result.recordset;

    if (rows.length > 0) {
      response.PickupBoyList = rows.map(row => ({
        PickupBoyCode: row.Employee_Code,
        PickupName: row.Employee_Name,
        Username: row.Username
      }));

      response.Message = "Data Found";
      response.Count = rows.length;
    } else {
      response.Message = "Data Not Found";
      response.Count = 0;
    }

    res.json(response);

  } catch (err) {
    console.error(err);
    response.IsError = 1;
    response.Message = err.message;
    res.status(500).json(response);
  }
};

const PickupPendingData = async (req, res) => {
  const Vendor_code = req.query.Vendor_code;
  const get = {};
  
  try {
    const pool = await sql.connect(dbconfig);

    // Main pickup pending data query
    const str = `
      SELECT e.AwbNo, e.OrderNo, e.Bookdate, e.Shipper_Name, e.qty, e.ChargedWt,
             c.customer_name, cc.Consignee_name, m.mode_name,
             (e.shipperAdd1 + ' ' + e.shipperAdd2 + ' ' + e.ShipperAdd3 + ' ' + d.DESTINATION_NAME + ' ' + e.shipperpin) AS [Address],
             e.Customer_Tel, d.destination_name AS originname, dd.destination_name AS destinationname
      FROM pickupentry e
      LEFT JOIN Destinationmast d ON e.Origin_Code = d.Destination_code
      LEFT JOIN Destinationmast dd ON e.Destination_code = dd.Destination_code
      LEFT JOIN Customermast c ON e.Customer_code = c.Customer_code
      LEFT JOIN consigneemast cc ON e.Consignee_name = cc.Consignee_code
      LEFT JOIN modemast m ON e.mode_code = m.mode_code
      WHERE e.Status = 'OrderBooked' AND e.Vendor_Code1 = @Vendor_code
    `;

    const pickupResult = await pool.request()
      .input('Vendor_code', sql.NVarChar, Vendor_code)
      .query(str);

    // Build ListDATA array
    const rows = pickupResult.recordset;
    const ListDATA = rows.map(r => ({
      AwbNo: r.AwbNo,
      OrderNo: r.OrderNo,
      Bookdate: r.Bookdate,
      Customer_Tel: r.Customer_Tel,
      Address: r.Address,
      Shipper_Name: r.Shipper_Name,
      Customer_Name: r.customer_name,
      Consignee_Name: r.Consignee_name,
      Mode_Name: r.mode_name,
      FromLocation: r.originname,
      ToLocation: r.destinationname,
      Qty: r.qty ? parseInt(r.qty) : 0,
      ActualWt: r.ChargedWt ? parseFloat(r.ChargedWt).toFixed(2) : "0.00"
    }));

    get.ListDATA = ListDATA;
    get.IsError = 0;
    get.ErrorMessage = "";

    // Get PickupPending count
    const pendingResult = await pool.request()
      .query(`SELECT COUNT(*) AS PickupPending FROM PickupEntry WHERE Status = 'OrderBooked'`);
    get.Pending = pendingResult.recordset[0].PickupPending;

    // Get PickupDone count
    const doneResult = await pool.request()
      .query(`SELECT COUNT(*) AS PickupDone FROM PickupEntry WHERE Status = 'PickupDone'`);
    get.PickupDone = doneResult.recordset[0].PickupDone;

    // Return success
    res.json(get);

  } catch (err) {
    console.error(err);
    res.status(500).json({
      IsError: 1,
      ErrorMessage: err.message
    });
  }
};

const PickupPendingDataByPickupBoyV = async (req, res) => {
  const vendor_code = req.query.Vendor_code;
  const resp = {
    ListDATA: [],
    IsError: 0,
    ErrorMessage: "",
    Count: 0
  };

  try {
    const pool = await sql.connect(dbconfig);

    const query = `
      SELECT e.OrderNo, e.AwbNo, e.Bookdate, e.Shipper_Name,
        e.shipperAdd1 + ' ' + e.shipperAdd2 + ' ' + e.ShipperAdd3 + ' ' + d.DESTINATION_NAME + ' ' + e.shipperpin AS Address,
        e.Customer_Tel, e.Qty, e.ActualWt
      FROM pickupentry e
      LEFT OUTER JOIN Destinationmast d ON e.Origin_Code = d.Destination_code
      WHERE e.Status = 'PickupGenerate' AND e.Vendor_Code1 = @Vendor_code
    `;

    const result = await pool.request()
      .input("Vendor_code", sql.NVarChar, vendor_code)
      .query(query);

    const data = result.recordset;

    if (data.length > 0) {
      resp.ListDATA = data.map(row => ({
        OrderNo: row.OrderNo,
        Bookdate: row.Bookdate,
        Customer_Tel: row.Customer_Tel,
        Address: row.Address,
        Shipper_Name: row.Shipper_Name,
        ActualWt: parseFloat(row.ActualWt),
        Qty: parseInt(row.Qty),
        AwbNo: row.AwbNo
      }));

      resp.Count = data.length;
    }

  } catch (err) {
    console.error(err);
    resp.IsError = 1;
    resp.ErrorMessage = err.message;
  }

  res.json(resp);
};

const PickupPendingDataByPickupBoyE = async (req, res) => {
  const vendor_code = req.query.Vendor_code;
  const username = req.query.username;

  const resp = {
    ListDATA: [],
    IsError: 0,
    ErrorMessage: "",
    Count: 0
  };

  try {
    const pool = await sql.connect(dbconfig);

    const query = `
      SELECT e.OrderNo, e.AwbNo, e.Bookdate, e.Shipper_Name,
        e.shipperAdd1 + ' ' + e.shipperAdd2 + ' ' + e.shipperAdd3 + ' ' + d.DESTINATION_NAME + ' ' + e.shipperpin AS Address,
        e.Customer_Tel, e.Qty, e.ActualWt
      FROM pickupentry e
      LEFT OUTER JOIN Destinationmast d ON e.Origin_Code = d.Destination_code
      WHERE e.Status = 'PickupGenerate' AND e.Vendor_Code1 = @Vendor_code AND e.userName = @username
    `;

    const result = await pool.request()
      .input("Vendor_code", sql.NVarChar, vendor_code)
      .input("username", sql.NVarChar, username)
      .query(query);

    const data = result.recordset;

    if (data.length > 0) {
      resp.ListDATA = data.map(row => ({
        OrderNo: row.OrderNo,
        Bookdate: row.Bookdate,
        Customer_Tel: row.Customer_Tel,
        Address: row.Address,
        Shipper_Name: row.Shipper_Name,
        ActualWt: parseFloat(row.ActualWt),
        Qty: parseInt(row.Qty),
        AwbNo: row.AwbNo
      }));

      resp.Count = data.length;
    }

  } catch (err) {
    console.error(err);
    resp.IsError = 1;
    resp.ErrorMessage = err.message;
  }

  res.json(resp);
};

// const PickupDone = async (req, res) => {
//   const order = req.body;

//   const resp = {
//     message: "",
//     status: 0,
//     count: 0
//   };

//   try {
//     const pool = await sql.connect(dbconfig);

//     let strQuery = "";

//     if (order.status === "Confirm") {

//       strQuery = `
//         INSERT INTO Entrymast (
//           Location_code, OrderNo, Customer_code, Shipper_Name, Consignee_Name, Consignee_Tel, Consignee_Pin, Bookdate, customer_tel,
//           Mode_code, Destination_code, Origin_code, ActualWt, Vendor_Code1, Qty, VolumetricWt, ChargedWt, RatePerkg, FuelCharges, Rate,
//           DcktCharges, FOVCharges, ODACharges, PickupCharges, COFCharges, DeliveryCharges, LoadingCharges, UnloadingCharges,
//           CODCharges, FODCharges, HandlingCharges, PackingCharges, WareHousingCharges, DemurrageCharges, ShipHoldCharges,
//           MallDelCharges, TimeSpecDElCharges, AppointmentDElCharges, SpecialDelCharges, OrderCancelCharges, AddressCorrectionCharges,
//           ReattmptdelCharges, NDTCharges, UniounCharges, TransInsCharges, OtherCharges, IGSTPer, CGSTPer, SGSTPer, IGST, CGST, SGST,
//           TotalAmt, Awbno, Transaction_Type, Status, Total_GST, Amount, Commission_Per, Commission_Amt, BillNo, BillDate, BillFrom,
//           BillTo, BillGenerate
//         )
//         SELECT
//           Location_code, OrderNo, Customer_code, Shipper_Name, Consignee_Name, Consignee_Tel, Consignee_Pin, Bookdate, customer_tel,
//           Mode_code, Destination_code, Origin_code, ActualWt, Vendor_Code1, Qty, VolumetricWt, ChargedWt, RatePerkg, FuelCharges, Rate,
//           DcktCharges, FOVCharges, ODACharges, PickupCharges, COFCharges, DeliveryCharges, LoadingCharges, UnloadingCharges,
//           CODCharges, FODCharges, HandlingCharges, PackingCharges, WareHousingCharges, DemurrageCharges, ShipHoldCharges,
//           MallDelCharges, TimeSpecDElCharges, AppointmentDElCharges, SpecialDelCharges, OrderCancelCharges, AddressCorrectionCharges,
//           ReattmptdelCharges, NDTCharges, UniounCharges, TransInsCharges, OtherCharges, IGSTPer, CGSTPer, SGSTPer, IGST, CGST, SGST,
//           TotalAmt, Awbno, Transaction_Type, Status, Total_GST, Amount, Commission_Per, Commission_Amt, BillNo, BillDate, BillFrom,
//           BillTo, BillGenerate
//         FROM PickupEntry WHERE awbno = @awbno;

//         UPDATE Entrymast SET Status = 'InTransit', Recvremark = @receRemark WHERE awbno = @awbno;

//         UPDATE PickupEntry SET Status = 'PickupDone', RecvRemark = @receRemark, DelvDt = @PickupDoneDate, DelvTime = @PickupDoneTime WHERE AwbNo = @awbno;
//       `;

//     } else {
//       strQuery = `
//         UPDATE PickupEntry
//         SET Status = 'PickupCancel',
//             RecvRemark = @receRemark,
//             DelvDt = @PickupDoneDate,
//             DelvTime = @PickupDoneTime,
//             Remark = @reason
//         WHERE AwbNo = @awbno;
//       `;
//     }

//     // Execute queries
//     await pool.request()
//       .input("awbno", sql.NVarChar, order.awbno)
//       .input("receRemark", sql.NVarChar, order.receRemark)
//       .input("PickupDoneDate", sql.NVarChar, order.PickupDoneDate)
//       .input("PickupDoneTime", sql.NVarChar, order.PickupDoneTime)
//       .input("reason", sql.NVarChar, order.reason || "")
//       .query(strQuery);

//     resp.message = "Data Updated Successfully";
//     resp.status = 0;
//     resp.count = 1;

//   } catch (err) {
//     console.error(err);
//     resp.message = err.message;
//     resp.status = 1;
//     resp.count = 0;
//   }

//   res.json(resp);
// };



// const pickupDone = async (req, res) => {
//   const order = req.body;

//   const {
//     awbno,
//     status,
//     receRemark,
//     PickupDoneDate,
//     PickupDoneTime,
//     reason
//   } = order;

//   let query = '';

//   if (!awbno) {
//     return res.status(400).json({ status: 1, message: 'awbno is required' });
//   }

//   try {
//     const pool = await sql.connect(dbconfig);

//     if (status === 'Confirm') {
//       query += `
//         INSERT INTO Entrymast (
//           Location_code, OrderNo, Customer_code, Shipper_Name, Consignee_Name, Consignee_Tel, Consignee_Pin, Bookdate, customer_tel,
//           Mode_code, Destination_code, Origin_code, ActualWt, Vendor_Code1, Qty, VolumetricWt, ChargedWt, RatePerkg, FuelCharges, Rate,
//           DcktCharges, FOVCharges, ODACharges, PickupCharges, COFCharges, DeliveryCharges, LoadingCharges, UnloadingCharges,
//           CODCharges, FODCharges, HandlingCharges, PackingCharges, WareHousingCharges, DemurrageCharges, ShipHoldCharges,
//           MallDelCharges, TimeSpecDElCharges, AppointmentDElCharges, SpecialDelCharges, OrderCancelCharges, AddressCorrectionCharges,
//           ReattmptdelCharges, NDTCharges, UniounCharges, TransInsCharges, OtherCharges, IGSTPer, CGSTPer, SGSTPer,
//           IGST, CGST, SGST, TotalAmt, Awbno, Transaction_Type, Status, Total_GST, Amount, Commission_Per, Commission_Amt,
//           BillNo, BillDate, BillFrom, BillTo, BillGenerate
//         )
//         SELECT 
//           Location_code, OrderNo, Customer_code, Shipper_Name, Consignee_Name, Consignee_Tel, Consignee_Pin, Bookdate, customer_tel,
//           Mode_code, Destination_code, Origin_code, ActualWt, Vendor_Code1, Qty, VolumetricWt, ChargedWt, RatePerkg, FuelCharges, Rate,
//           DcktCharges, FOVCharges, ODACharges, PickupCharges, COFCharges, DeliveryCharges, LoadingCharges, UnloadingCharges,
//           CODCharges, FODCharges, HandlingCharges, PackingCharges, WareHousingCharges, DemurrageCharges, ShipHoldCharges,
//           MallDelCharges, TimeSpecDElCharges, AppointmentDElCharges, SpecialDelCharges, OrderCancelCharges, AddressCorrectionCharges,
//           ReattmptdelCharges, NDTCharges, UniounCharges, TransInsCharges, OtherCharges, IGSTPer, CGSTPer, SGSTPer,
//           IGST, CGST, SGST, TotalAmt, Awbno, Transaction_Type, Status, Total_GST, Amount, Commission_Per, Commission_Amt,
//           BillNo, BillDate, BillFrom, BillTo, BillGenerate
//         FROM PickupEntry
//         WHERE awbno = '${awbno}';

//         UPDATE Entrymast 
//         SET Status = 'InTransit', Recvremark = '${receRemark}'
//         WHERE awbno = '${awbno}';

//         UPDATE PickupEntry 
//         SET Status = 'PickupDone', RecvRemark = '${receRemark}', DelvDt = '${PickupDoneDate}', DelvTime = '${PickupDoneTime}'
//         WHERE awbno = '${awbno}';
//       `;
//     } else {
//       query += `
//         UPDATE PickupEntry 
//         SET Status = 'PickupCancel', RecvRemark = '${receRemark}', DelvDt = '${PickupDoneDate}', DelvTime = '${PickupDoneTime}', Remark = '${reason}'
//         WHERE awbno = '${awbno}';
//       `;
//     }

//     await pool.request().query(query);

//     res.json({
//       status: 0,
//       message: 'Data Updated Successfully',
//       count: 1
//     });
//   } catch (error) {
//     res.status(500).json({
//       status: 1,
//       message: error.message,
//       count: 0
//     });
//   }
// };

const pickupDone = async (req, res) => {
    const { awbno, status, receRemark, PickupDoneDate, PickupDoneTime, reason } = req.body;

    try {
        let pool = await sql.connect(dbconfig);

        let result = await pool.request()
            .input('awbno', sql.NVarChar(50), awbno)
            .input('status', sql.NVarChar(50), status)
            .input('receRemark', sql.NVarChar(500), receRemark)
            .input('PickupDoneDate', sql.NVarChar(50), PickupDoneDate)
            .input('PickupDoneTime', sql.NVarChar(50), PickupDoneTime)
            .input('reason', sql.NVarChar(500), reason || null)
            .execute('dbo.Sp_PickupDone');

        return res.status(200).json({
            status: 0,
            message: 'Pickup updated successfully'
        });

    } catch (error) {
        return res.status(500).json({
            status: 1,
            message: error.message
        });
    }
};

const CancelDone = async (req, res) => {
  const cancel = req.body;
  const response = {};

  try {
    const pool = await sql.connect(dbconfig);

    const strQuery = `
      UPDATE PickupEntry
      SET Status = @Status,
          DelvDt = @CancelDate,
          RecvRemark = @Reason,
          Remark = @Remark,
          PickupBoy = @PickupBoy
      WHERE awbNo = @AwbNo
        AND PickupSheetNo = @PickupSheetNo
        AND Vendor_code1 = @Vendor_code
    `;

    await pool.request()
      .input('Status', sql.NVarChar, cancel.Status)
      .input('CancelDate', sql.NVarChar, cancel.CancelDate)
      .input('Reason', sql.NVarChar, cancel.Reason)
      .input('Remark', sql.NVarChar, cancel.Remark)
      .input('PickupBoy', sql.NVarChar, cancel.PickupBoy)
      .input('AwbNo', sql.NVarChar, cancel.AwbNo)
      .input('PickupSheetNo', sql.NVarChar, cancel.PickupSheetNo)
      .input('Vendor_code', sql.NVarChar, cancel.Vendor_code)
      .query(strQuery);

    response.message = cancel.Status + " Succeed";
    response.status = 0;
    response.count = 1;

  } catch (err) {
    console.error(err);
    response.message = err.message;
    response.status = 1;
    response.count = 0;
  }

  res.json(response);
};

const searchShipment = async (req, res) => {
  const { Vendor_code, AwbNo } = req.body;
  const awbNoResult = {};

  try {
    let pool = await sql.connect(dbconfig);

    const query = `
      SELECT e.AwbNo, e.Bookdate, e.Shipper_Name,
             (e.shipperAdd1 + ' ' + e.shipperAdd2 + ' ' + e.ShipperAdd3 + ' ' + d.DESTINATION_NAME + ' ' + e.shipperpin) AS Address,
             e.Qty, e.ActualWt
      FROM pickupentry e
      LEFT JOIN Destinationmast d ON e.Origin_Code = d.Destination_code
      WHERE e.Status = 'OrderBooked'
        AND e.Vendor_Code1 = @Vendor_code
        AND e.AwbNo = @AwbNo
    `;

    const result = await pool.request()
      .input('Vendor_code', sql.NVarChar, Vendor_code)
      .input('AwbNo', sql.NVarChar, AwbNo)
      .query(query);

    if (result.recordset.length > 0) {
      const row = result.recordset[0];

      awbNoResult.AwbNo = row.AwbNo;
      awbNoResult.Bookdate = row.Bookdate ? new Date(row.Bookdate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : null;
      awbNoResult.Shipper_Name = row.Shipper_Name;
      awbNoResult.Address = row.Address || "";
      awbNoResult.Qty = row.Qty;
      awbNoResult.ActualWt = row.ActualWt;

      awbNoResult.IsError = 0;
      awbNoResult.ErrorMessage = "";
    } else {
      awbNoResult.IsError = 0;
      awbNoResult.ErrorMessage = "No data found";
    }

  } catch (err) {
    console.error(err);
    awbNoResult.IsError = 1;
    awbNoResult.ErrorMessage = err.message;
  }

  res.json(awbNoResult);
};

//test panding
const generateRandomString = (length) => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < length; i++)
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  return result;
};

const pickupGenerate = async (req, res) => {
  const pickup = req.body;
  const resp = {};
  const PickupSheetNo = generateRandomString(5);
  let Count = 0;

  try {
    let pool = await sql.connect(dbconfig);

    for (let i = 0; i < pickup.GetAwbNoList.length; i++) {
      const AWB = pickup.GetAwbNoList[i];
      let Username = "";

      // ✅ 1. Get Employee_Name from EmployeeMast
      const empResult = await pool.request()
        .input("Employee_code", sql.NVarChar, pickup.PickupBoy)
        .query(`
          SELECT Employee_code, Employee_Name
          FROM employeemast
          WHERE Employee_code = @Employee_code
        `);

      if (empResult.recordset.length > 0) {
        Username = empResult.recordset[0].Employee_Name;
      }

      // ✅ 2. Update PickupEntry for each AWB
      const updateResult = await pool.request()
        .input("PickupDate", sql.NVarChar, pickup.PickupDate)
        .input("PickupSheetNo", sql.NVarChar, PickupSheetNo)
        .input("PickupBoy", sql.NVarChar, pickup.PickupBoy)
        .input("Remark", sql.NVarChar, pickup.Remark)
        .input("Username", sql.NVarChar, Username)
        .input("AwbNo", sql.NVarChar, AWB.awbno)
        .query(`
          UPDATE PickupEntry
          SET Status = 'PickupGenerate',
              PickupDt = @PickupDate,
              PickupSheetNo = @PickupSheetNo,
              PickupBoy = @PickupBoy,
              Remark = @Remark,
              Username = @Username
          WHERE awbno = @AwbNo
        `);

      Count += updateResult.rowsAffected[0];
    }

    resp.count = Count;
    resp.message = `${Count} Airwaybill number(s) updated successfully`;
    resp.status = 0;

  } catch (err) {
    console.error(err);
    resp.count = Count;
    resp.message = err.message;
    resp.status = 1;
  }

  res.json(resp);
};

const GetPickupBoyList = async (req, res) => {
  const { Vendor_code } = req.query;
  const response = {};

  try {
    const pool = await sql.connect(dbconfig);

    const result = await pool.request()
      .input("Vendor_code", sql.NVarChar, Vendor_code)
      .query(`
        SELECT Employee_Code, Employee_Name, Username 
        FROM EmployeeMast 
        WHERE Vendor_code = @Vendor_code
      `);

    const rows = result.recordset;

    const PickupBoyList = rows.map(row => ({
      PickupBoyCode: row.Employee_Code,
      PickupName: row.Employee_Name,
      Username: row.Username
    }));

    response.PickupBoyList = PickupBoyList;
    response.IsError = 0;
    response.Message = rows.length > 0 ? "Data Found" : "Data Not Found";
    response.Count = rows.length;

  } catch (err) {
    console.error(err);
    response.IsError = 1;
    response.Message = err.message;
    response.Count = 0;
  }

  res.json(response);
};

const GetViewData = async (req, res) => {
  const { Vendor_code } = req.query;
  const response = {};

  try {
    const pool = await sql.connect(dbconfig);

    const result = await pool.request()
      .input("Vendor_code", sql.NVarChar, Vendor_code)
      .query(`
        SELECT 
          e.OrderNo,
          e.Awbno,
          e.PickupSheetNo,
          e.Bookdate,
          e.Shipper_Name,
          e.shipperAdd1 + ' ' + e.shipperAdd2 + ' ' + e.ShipperAdd3 + ' ' + d.DESTINATION_NAME + ' ' + e.shipperpin AS Address,
          e.Customer_Tel
        FROM pickupentry e
        LEFT OUTER JOIN Destinationmast d ON e.Origin_Code = d.Destination_code
        WHERE e.Status = 'PickupGenerate' AND e.Vendor_Code1 = @Vendor_code
      `);

    const rows = result.recordset;

    const ListDATA = rows.map(row => ({
      AwbNo: row.Awbno,
      PickupSheetNo: row.PickupSheetNo,
      OrderNo: row.OrderNo,
      Bookdate: row.Bookdate,
      Customer_Tel: row.Customer_Tel,
      Address: row.Address,
      Shipper_Name: row.Shipper_Name
    }));

    response.ListDATA = ListDATA;
    response.IsError = 0;
    response.ErrorMessage = "";

  } catch (err) {
    console.error(err);
    response.IsError = 1;
    response.ErrorMessage = err.message;
  }

  res.json(response);
};

const SearchDataByPickupBoy = async (req, res) => {
  const { Vendor_code, PickupBoy } = req.query;
  const response = {};

  try {
    const pool = await sql.connect(dbconfig);

    const result = await pool.request()
      .input("Vendor_code", sql.NVarChar, Vendor_code)
      .input("PickupBoy", sql.NVarChar, PickupBoy)
      .query(`
        SELECT 
          e.OrderNo,
          e.Awbno,
          e.PickupSheetNo,
          e.Bookdate,
          e.Shipper_Name,
          e.shipperAdd1 + ' ' + e.shipperAdd2 + ' ' + e.shipperAdd3 + ' ' + d.DESTINATION_NAME + ' ' + e.shipperpin AS Address,
          e.Customer_Tel
        FROM pickupentry e
        LEFT OUTER JOIN Destinationmast d ON e.Origin_Code = d.Destination_code
        WHERE Status = 'PickupGenerate' AND e.Vendor_Code1 = @Vendor_code AND e.PickupBoy = @PickupBoy
      `);

    const rows = result.recordset;

    const ListDATA = rows.map(row => ({
      AwbNo: row.Awbno,
      PickupSheetNo: row.PickupSheetNo,
      OrderNo: row.OrderNo,
      Pickup_Generate_Date: row.Bookdate,
      Customer_Tel: row.Customer_Tel,
      Address: row.Address,
      Shipper_Name: row.Shipper_Name
    }));

    response.ListDATA = ListDATA;
    response.IsError = 0;
    response.ErrorMessage = "";

  } catch (err) {
    console.error(err);
    response.IsError = 1;
    response.ErrorMessage = err.message;
  }

  res.json(response);
};

const SearchDataByPickupSheetNo = async (req, res) => {
  const { Vendor_code, PickupSheet } = req.query;
  const response = {};

  try {
    const pool = await sql.connect(dbconfig);

    const result = await pool.request()
      .input("Vendor_code", sql.NVarChar, Vendor_code)
      .input("PickupSheet", sql.NVarChar, PickupSheet)
      .query(`
        SELECT 
          e.OrderNo,
          e.Awbno,
          e.PickupSheetNo,
          e.Bookdate,
          e.Shipper_Name,
          e.shipperAdd1 + ' ' + e.shipperAdd2 + ' ' + e.shipperAdd3 + ' ' + d.DESTINATION_NAME + ' ' + e.shipperpin AS Address,
          e.Customer_Tel
        FROM pickupentry e
        LEFT OUTER JOIN Destinationmast d ON e.Origin_Code = d.Destination_code
        WHERE Status = 'PickupGenerate' 
          AND e.Vendor_Code1 = @Vendor_code 
          AND e.PickupSheetNo = @PickupSheet
      `);

    const rows = result.recordset;

    const ListDATA = rows.map(row => ({
      AwbNo: row.Awbno,
      Bookdate: row.Bookdate,
      PickupSheetNo: row.PickupSheetNo,
      OrderNo: row.OrderNo,
      Pickup_Generate_Date: row.Bookdate,
      Customer_Tel: row.Customer_Tel,
      Address: row.Address,
      Shipper_Name: row.Shipper_Name
    }));

    response.ListDATA = ListDATA;
    response.IsError = 0;
    response.ErrorMessage = "";

  } catch (err) {
    console.error(err);
    response.IsError = 1;
    response.ErrorMessage = err.message;
  }

  res.json(response);
};

const SearchDataByPickupDate = async (req, res) => {
  const { Vendor_code, PickupDate } = req.query;
  const response = {};

  try {
    const pool = await sql.connect(dbconfig);

    const result = await pool.request()
      .input("Vendor_code", sql.NVarChar, Vendor_code)
      .input("PickupDate", sql.NVarChar, PickupDate)
      .query(`
        SELECT 
          e.OrderNo,
          e.Awbno,
          e.PickupSheetNo,
          e.Bookdate,
          e.Shipper_Name,
          e.shipperAdd1 + ' ' + e.shipperAdd2 + ' ' + e.shipperAdd3 + ' ' + d.DESTINATION_NAME + ' ' + e.shipperpin AS Address,
          e.Customer_Tel
        FROM pickupentry e
        LEFT OUTER JOIN Destinationmast d ON e.Origin_Code = d.Destination_code
        WHERE e.Status = 'PickupGenerate' 
          AND e.Vendor_Code1 = @Vendor_code
          AND e.PickupDt = @PickupDate
      `);

    const rows = result.recordset;

    const ListDATA = rows.map(row => ({
      AwbNo: row.Awbno,
      PickupSheetNo: row.PickupSheetNo,
      OrderNo: row.OrderNo,
      Pickup_Generate_Date: row.Bookdate,
      Customer_Tel: row.Customer_Tel,
      Address: row.Address,
      Shipper_Name: row.Shipper_Name
    }));

    response.ListDATA = ListDATA;
    response.IsError = 0;
    response.ErrorMessage = "";

  } catch (err) {
    console.error(err);
    response.IsError = 1;
    response.ErrorMessage = err.message;
  }

  res.json(response);
};

const DeleteDataByPickupBoy = async (req, res) => {
  const { Vendor_code, PickupBoy } = req.query;
  const resp = {};
  let count = 0;

  try {
    const pool = await sql.connect(dbconfig);

    const result = await pool.request()
      .input("Vendor_code", sql.NVarChar, Vendor_code)
      .input("PickupBoy", sql.NVarChar, PickupBoy)
      .query(`
        UPDATE PickupEntry 
        SET Status = 'OrderBooked'
        WHERE Status = 'PickupGenerate'
          AND Vendor_Code1 = @Vendor_code
          AND PickupBoy = @PickupBoy
      `);

    count = result.rowsAffected[0];

    resp.count = count;
    resp.message = "Data Deleted Successfully";
    resp.status = 0;

  } catch (err) {
    console.error(err);
    resp.count = count;
    resp.message = err.message;
    resp.status = 1;
  }

  res.json(resp);
};

const DeleteDataByPickupSheet = async (req, res) => {
  const { Vendor_code, PickupSheet } = req.query;
  const resp = {};
  let count = 0;

  try {
    const pool = await sql.connect(dbconfig);

    const result = await pool.request()
      .input("Vendor_code", sql.NVarChar, Vendor_code)
      .input("PickupSheet", sql.NVarChar, PickupSheet)
      .query(`
        UPDATE PickupEntry 
        SET Status = 'OrderBooked'
        WHERE Status = 'PickupGenerate'
          AND Vendor_Code1 = @Vendor_code
          AND PickupSheetNo = @PickupSheet
      `);

    count = result.rowsAffected[0];

    resp.count = count;
    resp.message = "Data Deleted Successfully";
    resp.status = 0;

  } catch (err) {
    console.error(err);
    resp.count = count;
    resp.message = err.message;
    resp.status = 1;
  }

  res.json(resp);
};

const DeleteDataByPickupSheetDate = async (req, res) => {
  const { Vendor_code, PickupDate } = req.query;
  const resp = {};
  let count = 0;

  try {
    const pool = await sql.connect(dbconfig);

    const result = await pool.request()
      .input("Vendor_code", sql.NVarChar, Vendor_code)
      .input("PickupDate", sql.NVarChar, PickupDate)
      .query(`
        UPDATE PickupEntry 
        SET Status = 'OrderBooked'
        WHERE Status = 'PickupGenerate'
          AND Vendor_Code1 = @Vendor_code
          AND PickupDt = @PickupDate
      `);

    count = result.rowsAffected[0];

    resp.count = count;
    resp.message = "Data Deleted Successfully";
    resp.status = 0;

  } catch (err) {
    console.error(err);
    resp.count = count;
    resp.message = err.message;
    resp.status = 1;
  }

  res.json(resp);
};

const GetPODPending = async (req, res) => {
  const { Vendor_Code } = req.query;

  let result = {
    getPodPendingData: [],
    Count: 0,
    IsError: 0,
    Message: ""
  };

  try {
    const pool = await sql.connect(dbconfig);

    const query = `
      SELECT e.awbno, e.bookdate, p.orderNo, cc.Consignee_name,
        e.Consignee_add1 + ' ' + e.Consignee_add2 + ' ' + e.Consignee_add3 AS Consignee_Add,
        e.Consignee_pin, e.Consignee_tel, e.status, e.drsno, e.drsdt, e.delvdt, e.recvname, e.TelNo, e.sign, e.stamp, e.recvremark,
        c.customer_name, m.mode_name,
        d.destination_name AS fromlocation,
        dd.destination_name AS toLocation,
        e.qty, e.chargedwt
      FROM entrymast e
      LEFT JOIN customermast c ON e.customer_code = c.customer_code
      LEFT JOIN modemast m ON e.mode_code = m.mode_code
      LEFT JOIN destinationmast d ON e.origin_code = d.destination_code
      LEFT JOIN destinationmast dd ON e.destination_code = dd.destination_code
      LEFT JOIN consigneemast cc ON e.consignee_name = cc.consignee_code
      LEFT JOIN pickupentry p ON e.Awbno = p.Awbno
      WHERE e.Status = 'InTransit' AND e.vendor_code1 = @Vendor_Code
    `;

    const resultQuery = await pool.request()
      .input("Vendor_Code", sql.NVarChar, Vendor_Code)
      .query(query);

    const data = resultQuery.recordset;

    result.getPodPendingData = data.map(row => ({
      AWBNumber: row.awbno,
      OrderNo: row.orderNo,
      BookDate: row.bookdate,
      Consignee: row.Consignee_name,
      ConsigneeAddress: row.Consignee_Add,
      ConsigneePINCode: row.Consignee_pin,
      ConsigneeContact: row.Consignee_tel,
      Customer: row.customer_name,
      Mode: row.mode_name,
      FromLocation: row.fromlocation,
      ToLocation: row.toLocation,
      Weight: parseFloat(row.chargedwt).toFixed(2),
      Qty: row.qty
    }));

    result.Count = data.length;
    result.IsError = 0;
    result.Message = data.length > 0 ? "Data Found" : "No Data";

    res.json(result);

  } catch (err) {
    console.error(err);
    result.IsError = 1;
    result.Message = err.message;
    result.Count = 0;
    res.json(result);
  }
};

const UpdateRunSheet = async (req, res) => {
  const pOD = req.body;

  let response = {
    count: 0,
    message: "",
    status: 0
  };

  let Customer_Name = "";
  let Customer_PhoneNumber = "";

  try {
    const pool = await sql.connect(dbconfig);

    // 1. Update Entrymast
    const updateEntryQuery = `
      UPDATE Entrymast SET
        status = @status,
        delvdt = GETDATE(),
        recvname = @receName,
        PodImage = @podImage,
        SignImage = @signImage,
        TelNo = @receNumber,
        sign = @sign,
        stamp = @sign,
        recvremark = @receRemark,
        DelvTime = LTRIM(RIGHT(CONVERT(VARCHAR(20), GETDATE(), 100), 7)),
        ReasonName = @reason
      WHERE awbno = @awbno
    `;

    await pool.request()
      .input("status", sql.NVarChar, pOD.status)
      .input("receName", sql.NVarChar, pOD.receName)
      .input("podImage", sql.NVarChar, pOD.podImage)
      .input("signImage", sql.NVarChar, pOD.signImage)
      .input("receNumber", sql.NVarChar, pOD.receNumber)
      .input("sign", sql.Int, pOD.sign)
      .input("receRemark", sql.NVarChar, pOD.receRemark)
      .input("reason", sql.NVarChar, pOD.reason)
      .input("awbno", sql.NVarChar, pOD.awbno)
      .query(updateEntryQuery);

    // 2. Fetch Customer details
    const customerQuery = `
      SELECT cm.Customer_Tel, cm.Customer_Name
      FROM EntryMast e
      LEFT JOIN CustomerMast cm ON cm.Customer_code = e.Customer_code
      WHERE AwbNo = @awbno
    `;

    const customerResult = await pool.request()
      .input("awbno", sql.NVarChar, pOD.awbno)
      .query(customerQuery);

    if (customerResult.recordset.length > 0) {
      const row = customerResult.recordset[0];
      Customer_Name = row.Customer_Name;
      Customer_PhoneNumber = row.Customer_Tel;
    }

    // 3. If Delivered, send SMS
    if (pOD.status === "Delivered") {
      const msg = `Dear ${Customer_Name} Your Shipment Awb No. ${pOD.awbno} Has Been Delivered On ${new Date().toISOString().slice(0,10)} Received By ${pOD.receName}, Pls Write Us For Any Support To vendor@3plindia.com`;

      const smsUrl = `https://kutility.org/app/smsapi/index.php?key=3632ADD00E2B00&campaign=XXXXXX&routeid=7type=text&contacts=${Customer_PhoneNumber}&senderid=TPLMIL&msg=${encodeURIComponent(msg)}&template_id=1707173149124811607&pe_id=1501596440000054980`;

      try {
        await axios.get(smsUrl);
      } catch (err) {
        console.error("SMS sending failed:", err.message);
      }
    }

    // 4. Insert into TempPodEntry
    const insertTempPodQuery = `
      INSERT INTO TempPodEntry(AwbNo, DelvDt, DelvTime, Destination_Name, Remark)
      VALUES (@awbno, GETDATE(), CONVERT(VARCHAR, GETDATE(), 108), @originname, @remark)
    `;

    let remarkValue = "";

    if (pOD.status === "Undelivered" || pOD.status === "RTO") {
      remarkValue = pOD.reason;
      await pool.request()
        .input("awbno", sql.NVarChar, pOD.awbno)
        .input("originname", sql.NVarChar, pOD.originname)
        .input("remark", sql.NVarChar, remarkValue)
        .query(insertTempPodQuery);

      // Save RTO image
      try {
        await SaveImageForPOD(pOD.podImage, pOD.awbno, "RTO");
      } catch (err) {
        console.error("SaveImageForPOD RTO failed:", err.message);
      }

    } else {
      remarkValue = "Shipment Delivered";
      await pool.request()
        .input("awbno", sql.NVarChar, pOD.awbno)
        .input("originname", sql.NVarChar, pOD.originname)
        .input("remark", sql.NVarChar, remarkValue)
        .query(insertTempPodQuery);

      // Save POD and Sign images
      try {
        await SaveImageForPOD(pOD.podImage, pOD.awbno, "POD");
      } catch (err) {
        console.error("SaveImageForPOD POD failed:", err.message);
      }

      try {
        await SaveImageForPOD(pOD.signImage, pOD.awbno, "Sign");
      } catch (err) {
        console.error("SaveImageForPOD Sign failed:", err.message);
      }
    }

    response.count = 1;
    response.message = "Data updated successfully";
    response.status = 0;

    res.json(response);

  } catch (err) {
    console.error(err);
    response.message = err.message;
    response.status = 1;
    res.json(response);
  }
};


// const updateRunSheet = async (req, res) => {
//   try {
//     const {
//       awbno,
//       status,
//       receName,
//       receNumber,
//       receRemark,
//       reason,
//       originname,
//       podImage,
//       signImage,
//       sign
//     } = req.body;

//     const pool = await sql.connect(dbconfig);

//     const result = await pool.request()
//       .input('awbno', sql.NVarChar(50), awbno)
//       .input('status', sql.NVarChar(50), status)
//       .input('receName', sql.NVarChar(100), receName)
//       .input('receNumber', sql.NVarChar(20), receNumber)
//       .input('receRemark', sql.NVarChar(250), receRemark)
//       .input('reason', sql.NVarChar(250), reason)
//       .input('originname', sql.NVarChar(100), originname)
//       .input('podImage', sql.NVarChar(sql.MAX), podImage)
//       .input('signImage', sql.NVarChar(sql.MAX), signImage)
//       .input('sign', sql.Int, sign || 0)
//       .output('ResultStatus', sql.Int)
//       .output('ResultMessage', sql.NVarChar(100))
//       .execute('Ssp_UpdateRunSheet');

//     return res.status(200).json({
//       status: result.output.ResultStatus,
//       message: result.output.ResultMessage
//     });
//   } catch (error) {
//     return res.status(500).json({ status: 1, message: error.message });
//   }
// };

// Dummy function for image saving (implement as per your logic)
const SaveImageForPOD = async (base64, awbno, type) => {
  // Example placeholder logic
  console.log(`Saving ${type} image for ${awbno}`);
  // Save to file system or cloud as per your requirement
};

const getReason = async (req, res) => {
  try {
    const pool = await sql.connect();

    const result = await pool.request().query(
      "SELECT ReasonName FROM ReasonMast ORDER BY ReasonName"
    );

    const reasons = result.recordset.map(row => ({
      Reason: row.ReasonName
    }));

    res.json(reasons);
  } catch (err) {
    console.error('SQL Error:', err);
    res.status(500).json({ error: err.message });
  }
};

const getLogin = async (req, res) => {
  const { username, password } = req.body; // assuming POST body

  let pool;
  try {
    // pool = await sql.connect();
    const pool = await sql.connect(dbconfig);

    // Step 1: Get UserType
    const userTypeResult = await pool.request()
      .input('username', sql.VarChar, username)
      .input('password', sql.VarChar, password)
      .query(`SELECT UserType FROM LoginMast WHERE Username = @username AND Password = @password`);

    if (userTypeResult.recordset.length === 0) {
      return res.json({
        count: 0,
        status: 0,
        message: "Invalid username or password"
      });
    }

    const userType = userTypeResult.recordset[0].UserType;
    let dataQuery, dataParams = [];

    if (userType === 1) {
      dataQuery = `
        SELECT Vendor_Code, Vendor_Name, Location_code, UserName, Password, Status, Logo
        FROM VendorMast
        WHERE Username = @username AND Password = @password AND Status = 'Active'
      `;
    } else {
      dataQuery = `
        SELECT l.Vendor_Code, l.Username, l.Password, m.Vendor_Name, m.Logo, m.Location_code, m.Status
        FROM LoginMast l
        JOIN VendorMast m ON l.Vendor_Code = m.Vendor_Code
        WHERE l.Username = @username AND l.Password = @password AND l.UserType = 0
      `;
    }

    const userResult = await pool.request()
      .input('username', sql.VarChar, username)
      .input('password', sql.VarChar, password)
      .query(dataQuery);

    if (userResult.recordset.length === 0) {
      return res.json({
        count: 0,
        status: 0,
        message: "Data Not Found"
      });
    }

    const dr = userResult.recordset[0];

    const vendorData = {
      Vendor_Code: dr.Vendor_Code || "",
      Vendor_Name: dr.Vendor_Name || "",
      Location: dr.Location_code || "",
      Status: dr.Status || "",
      Username: dr.Username || "",
      Password: dr.Password || "",
      Logo: dr.Logo || "",
      UserType: userType
    };

    res.json({
      count: 1,
      status: 1,
      message: "Data Found",
      data: vendorData
    });

  } catch (err) {
    console.error("SQL Error", err);
    res.status(500).json({
      count: 0,
      status: 0,
      message: err.message
    });
  } finally {
    if (pool) pool.close(); // close pool if used outside global
  }
};

const modifyPickup = async (req, res) => {
  const pickup = req.body;
  let Count = 0;

  try {
    // const pool = await poolPromise;
    let pool = await sql.connect(dbconfig.config);

    for (const AWB of pickup.GetAwbNoList) {
      // Get existing PickupSheetNo for this AWB
      const result = await pool.request()
        .input('awbno', sql.VarChar, AWB.awbno)
        .query(`SELECT PickupSheetNo FROM PickupEntry WHERE awbno = @awbno`);

      let pickupsheetno = "";
      if (result.recordset.length > 0) {
        pickupsheetno = result.recordset[0].PickupSheetNo;
      }

      // Update PickupEntry for this AWB
      const update = await pool.request()
        .input('remark', sql.VarChar, pickup.Remark)
        .input('pickupDate', sql.VarChar, pickup.PickupDate)
        .input('pickupBoy', sql.VarChar, pickup.PickupBoy)
        .input('awbno', sql.VarChar, AWB.awbno)
        .input('pickupsheetno', sql.VarChar, pickupsheetno)
        .query(`
          UPDATE PickupEntry
          SET Status = 'PickupGenerate',
              Remark = @remark,
              PickupDt = @pickupDate,
              PickupBoy = @pickupBoy
          WHERE awbno = @awbno AND PickupSheetNo = @pickupsheetno
        `);

      Count += update.rowsAffected[0];
    }

    res.json({
      count: Count,
      status: 0,
      message: `${Count} Data Updated Successfully !`
    });

  } catch (err) {
    console.error("SQL Error", err);
    res.status(500).json({
      count: 0,
      status: 1,
      message: err.message
    });
  }
};

const removeAWBNO = async (req, res) => {
  const { AWBNO, PickupSheetNo, Vendor_code } = req.query; // assuming GET with query params

  try {
    // const pool = await poolPromise;
    let pool = await sql.connect(dbconfig.config);

    const result = await pool.request()
      .input('AWBNO', AWBNO)
      .input('PickupSheetNo', PickupSheetNo)
      .input('Vendor_code', Vendor_code)
      .query(`UPDATE PickupEntry
              SET Status='OrderBooked', Remark='', PickupDt='', PickupBoy=''
              WHERE awbno=@AWBNO AND PickupSheetNo=@PickupSheetNo AND Vendor_Code1=@Vendor_code`);

    res.json({
      count: result.rowsAffected[0],
      message: "Data Removed Successfully!",
      status: 0
    });

  } catch (err) {
    console.error(err);
    res.json({
      count: 0,
      message: err.message,
      status: 1
    });
  }
};

const getReportByStatus = async (req, res) => {
  const { Vendor_code, status } = req.query; // GET parameters

  const response = {
    status: 1,
    message: "Data Not Found",
    count: 0,
    data: []
  };

  try {
    // const pool = await poolPromise;
    let pool = await sql.connect(dbconfig.config);

    const result = await pool.request()
      .input('Vendor_code', Vendor_code)
      .input('status', status)
      .query(`
        SELECT e.awbno, p.orderno, p.PickupSheetNo, e.bookdate, e.consignee_name, d.DESTINATION_NAME, e.consignee_pin, e.consignee_tel, e.status,
               e.Consignee_add1 + ' ' + e.Consignee_add2 + ' ' + e.Consignee_add3 + ' ' + d.DESTINATION_NAME AS Address
        FROM entrymast e
        JOIN pickupentry p ON e.awbno = p.awbno
        JOIN destinationmast d ON e.destination_code = d.destination_code
        WHERE e.vendor_code1 = @Vendor_code AND e.status = @status
      `);

    if (result.recordset.length > 0) {
      response.data = result.recordset.map(row => ({
        Awbno: row.awbno,
        orderno: row.orderno,
        PickupsheetNo: row.PickupSheetNo,
        destinationName: row.DESTINATION_NAME,
        address: row.Address,
        bookdate: row.bookdate,
        consigneeName: row.consignee_name,
        phoneNo: row.consignee_tel,
        status: row.status,
        pincode: row.consignee_pin
      }));
      response.status = 0;
      response.message = "Data Found";
      response.count = result.recordset.length;
    }

    res.json(response);

  } catch (err) {
    console.error('SQL Error:', err);
    res.status(500).json({
      status: 1,
      message: err.message,
      count: 0,
      data: []
    });
  }
};

// let pool = await sql.connect(dbconfig.config);
const getReportByDate = async (req, res) => {
  const { Vendor_code, Fromdate, ToDate } = req.query;

  const response = {
    status: 1,
    message: "Data Not Found",
    count: 0,
    data: []
  };

  try {
    let pool = await sql.connect(dbconfig.config);

    const result = await pool.request()
      .input('Vendor_code', Vendor_code)
      .input('Fromdate', Fromdate)
      .input('ToDate', ToDate)
      .query(`
        SELECT e.awbno, p.orderno, p.PickupSheetNo, e.bookdate, e.consignee_name, d.DESTINATION_NAME, e.consignee_pin, e.consignee_tel, e.status,
               e.Consignee_add1 + ' ' + e.Consignee_add2 + ' ' + e.Consignee_add3 + ' ' + d.DESTINATION_NAME AS Address
        FROM entrymast e
        JOIN pickupentry p ON e.awbno = p.awbno
        JOIN destinationmast d ON e.destination_code = d.destination_code
        WHERE e.vendor_code1 = @Vendor_code
          AND e.bookdate BETWEEN @Fromdate AND @ToDate
      `);

    if (result.recordset.length > 0) {
      response.data = result.recordset.map(row => ({
        Awbno: row.awbno,
        orderno: row.orderno,
        PickupsheetNo: row.PickupSheetNo,
        destinationName: row.DESTINATION_NAME,
        address: row.Address,
        bookdate: row.bookdate,
        consigneeName: row.consignee_name,
        phoneNo: row.consignee_tel,
        status: row.status,
        pincode: row.consignee_pin
      }));
      response.status = 0;
      response.message = "Data Found";
      response.count = result.recordset.length;
    }

    res.json(response);

  } catch (err) {
    console.error('SQL Error:', err);
    res.status(500).json({
      status: 1,
      message: err.message,
      count: 0,
      data: []
    });
  }
};

const getStatusList = async (req, res) => {
  const response = {
    status: 1,
    message: "Data Not Found",
    count: 0,
    data: []
  };

  try {
    let pool = await sql.connect(dbconfig.config);

    const result = await pool.request().query(`
      SELECT DISTINCT status FROM entrymast
    `);

    if (result.recordset.length > 0) {
      response.data = result.recordset.map(row => ({
        status1: row.status
      }));
      response.status = 0;
      response.message = "Data Found";
      response.count = result.recordset.length;
    }

    res.json(response);

  } catch (err) {
    console.error('SQL Error:', err);
    res.status(500).json({
      status: 1,
      message: err.message,
      count: 0,
      data: []
    });
  }
};

const getVendorProfile = async (req, res) => {
  const { Vendor_code } = req.query;

  const response = {
    status: 1,
    message: "Data Not Found",
    count: 0,
    data: []
  };

  try {
    let pool = await sql.connect(dbconfig.config);

    const result = await pool.request()
      .input('Vendor_code', Vendor_code)
      .query(`SELECT * FROM vendormast WHERE vendor_code = @Vendor_code`);

    if (result.recordset.length > 0) {
      response.data = result.recordset.map(row => ({
        ID: row.ID,
        Vendor_Code: row.Vendor_Code,
        Vendor_Name: row.Vendor_Name,
        Vendor_CName: row.Vendor_CName,
        Vendor_Add1: row.Vendor_Add1,
        Vendor_Add2: row.Vendor_Add2,
        Vendor_Add3: row.Vendor_Add3,
        Vendor_Pin: row.Vendor_Pin,
        Vendor_Tel: row.Vendor_Tel,
        Vendor_Fax: row.Vendor_Fax,
        Vendor_eMail: row.Vendor_eMail,
        Vendor_Web: row.Vendor_Web,
        Vendor_Fuel: row.Vendor_Fuel,
        Vendor_MobNo1: row.Vendor_MobNo1,
        Vendor_MobNo2: row.Vendor_MobNo2,
        sms: row.sms,
        Mail: row.Mail,
        fax: row.fax,
        GST: row.GST,
        Status: row.Status,
        logo: row.logo,
        Location_code: row.Location_code,
        State_code: row.State_code,
        Country_code: row.Country_code,
        Username: row.Username,
        Password: row.Password,
        TAndCAgree: row.TAndCAgree
      }));
      response.status = 0;
      response.message = "Data Found";
      response.count = result.recordset.length;
    }

    res.json(response);

  } catch (err) {
    console.error('SQL Error:', err);
    res.status(500).json({
      status: 1,
      message: err.message,
      count: 0,
      data: []
    });
  }
};

const getVPickupData = async (req, res) => {
  const { Vendor_Code } = req.query;

  try {
    let pool = await sql.connect(dbconfig.config);

    const result = await pool.request()
      .input('Vendor_Code', sql.VarChar, Vendor_Code)
      .query(`
        SELECT 
          COUNT(CASE WHEN status = 'PickupDone' THEN 1 ELSE NULL END) AS PickupDone,
          COUNT(CASE WHEN status = 'PickupGenerate' THEN 1 ELSE NULL END) AS PickupGenerate
        FROM Pickupentry
        WHERE vendor_code1 = @Vendor_Code
      `);

    if (result.recordset.length > 0) {
      const data = result.recordset.map(row => ({
        PickupDone: row.PickupDone,
        PickupPending: row.PickupGenerate
      }));

      res.json({
        status: 0,
        message: 'Data Found',
        count: result.recordset.length,
        data: data
      });
    } else {
      res.json({
        status: 1,
        message: 'Data Not Found',
        count: 0,
        data: []
      });
    }

  } catch (err) {
    console.error('SQL Error:', err);
    res.status(500).json({
      status: 1,
      message: err.message,
      count: 0,
      data: []
    });
  }
};

const getTransactionVendorHistory = async (req, res) => {
  const { Vendor_Code } = req.query;

  try {
    let pool = await sql.connect(dbconfig.config);

    const result = await pool.request()
      .input('Vendor_Code', sql.VarChar, Vendor_Code)
      .query(`
        SELECT p.Awbno, p.Orderno, c.Customer_Name, t.TransactionAmt, t.TransactionID, 
               t.TransactionDate, t.transactionstatus
        FROM pickupentry p
        JOIN customermast c ON p.customer_code = c.customer_code
        JOIN paymenttrans t ON p.Orderno = t.Orderno
        WHERE p.vendor_code1 = @Vendor_Code
          AND t.transactiontype IN (1,3)
        ORDER BY t.TransactionDate DESC
      `);

    const rows = result.recordset;

    if (rows.length > 0) {
      const data = rows.map(row => ({
        awbno: row.Awbno,
        OrderNo: row.Orderno,
        Customername: row.Customer_Name,
        TransactionStatus: row.transactionstatus,
        TransactionAmt: row.TransactionAmt,
        TransactionID: row.TransactionID,
        TransactionDate: row.TransactionDate
      }));

      res.json({
        status: 0,
        message: 'Data Found',
        count: rows.length,
        data: data
      });
    } else {
      res.json({
        status: 1,
        message: 'Data Not Found',
        count: 0,
        data: []
      });
    }

  } catch (err) {
    console.error('SQL Error:', err);
    res.status(500).json({
      status: 1,
      message: err.message,
      count: 0,
      data: []
    });
  }
};

const postOtherChg = async (req, res) => {
  try {
    const chg = req.body;

    let pool = await sql.connect(dbconfig.config);

    // Check if Vendor_Code already exists
    const checkResult = await pool.request()
      .input('Vendor_Code', sql.VarChar, chg.Vendor_Code)
      .query(`SELECT COUNT(*) as count FROM VendorChargesNew WHERE Vendor_Code = @Vendor_Code`);

    if (checkResult.recordset[0].count > 0) {
      return res.json({
        message: "Vendor code already exists. Rate not posted.",
        count: 0,
        status: 1
      });
    }

    // Insert Query (parameterized)
    const insertRequest = pool.request()
      .input('Vendor_Code', sql.VarChar, chg.Vendor_Code);

    const columns = [
      'AWB_Chg','MinTransit_Insurance_Chg','Transit_Insurance_Chg',
      'FOV_Chg_min','FOV_Chg','Fuel_Chg','ODA_Chg_min','ODA_Chg',
      'COF_Chg_min','COF_Chg','Pickup_Chg_min','Pickup_Chg',
      'Delivery_Chg_min','Delivery_Chg','Loading_Chg_min','Loading_Chg',
      'Unloading_Chg_min','Unloading_Chg','COD_Chg_min','COD_Chg',
      'FOD_Chg_min','FOD_Chg','Handling_Chg_min','Handling_Chg',
      'Packing_Chg_min','Packing_Chg','Warehousing_Chg_min','Warehousing_Chg',
      'Demurrage_Chg_min','Demurrage_Chg','Shipment_Holding_Chg_min','Shipment_Holding_Chg',
      'Mall_Delivery_Chg_min','Mall_Delivery_Chg','Time_Specific_Delivery_Chg_min','Time_Specific_Delivery_Chg',
      'Appoiment_Delivery_Chg_min','Appoiment_Delivery_Chg','Special_Delivery_Chg_min','Special_Delivery_Chg',
      'Order_Cancel_Chg_min','Order_Cancel_Chg','Address_Correction_Chg_min','Address_Correction_Chg',
      'ReAttempt_Delivery_Chg_min','ReAttempt_Delivery_Chg','NDT_Chg_min','NDT_Chg',
      'Union_Chg_min','Union_Chg','Other_Chg_min','Other_Chg'
    ];

    columns.forEach(col => {
      insertRequest.input(col, sql.VarChar, chg[col]);
    });

    const columnList = ['Vendor_Code', ...columns].join(',');
    const valueList = ['@Vendor_Code', ...columns.map(c => '@' + c)].join(',');

    const insertQuery = `
      INSERT INTO VendorChargesNew (${columnList})
      VALUES (${valueList})
    `;

    await insertRequest.query(insertQuery);

    res.json({
      message: "Rate Posted Successfully",
      count: 1,
      status: 0
    });

  } catch (err) {
    console.error('SQL Error:', err);
    res.status(500).json({
      message: err.message,
      count: 0,
      status: 1
    });
  }
};

// const GetOtherChg = async (req, res) => {
//     const { Vendor_Code } = req.query;

//     let response = {
//         status: 1,
//         message: "Data Not Found",
//         count: 0,
//         data: []
//     };

//     try {
//         let pool = await sql.connect(dbconfig);
//         const query = `SELECT * FROM [dbo].[VendorChargesNew] WHERE Vendor_Code = @Vendor_Code`;

//         const result = await pool.request()
//             .input('Vendor_Code', sql.VarChar, Vendor_Code)
//             .query(query);

//         const records = result.recordset;

//         if (records.length > 0) {
//             const formattedData = records.map(record => ({
//                 Vendor_Code: record.Vendor_Code,
//                 AWB_Chg: parseFloat(record.AWB_Chg).toFixed(2),
//                 MinTransit_Insurance_Chg: parseFloat(record.MinTransit_Insurance_Chg).toFixed(2),
//                 Transit_Insurance_Chg: parseFloat(record.Transit_Insurance_Chg).toFixed(2),
//                 FOV_Chg_min: parseFloat(record.FOV_Chg_min).toFixed(2),
//                 FOV_Chg: parseFloat(record.FOV_Chg).toFixed(2),
//                 Fuel_Chg: parseFloat(record.Fuel_Chg).toFixed(2),
//                 ODA_Chg_min: parseFloat(record.ODA_Chg_min).toFixed(2),
//                 ODA_Chg: parseFloat(record.ODA_Chg).toFixed(2),
//                 COF_Chg_min: parseFloat(record.COF_Chg_min).toFixed(2),
//                 COF_Chg: parseFloat(record.COF_Chg).toFixed(2),
//                 Pickup_Chg_min: parseFloat(record.Pickup_Chg_min).toFixed(2),
//                 Pickup_Chg: parseFloat(record.Pickup_Chg).toFixed(2),
//                 Delivery_Chg_min: parseFloat(record.Delivery_Chg_min).toFixed(2),
//                 Delivery_Chg: parseFloat(record.Delivery_Chg).toFixed(2),
//                 Loading_Chg_min: parseFloat(record.Loading_Chg_min).toFixed(2),
//                 Loading_Chg: parseFloat(record.Loading_Chg).toFixed(2),
//                 Unloading_Chg_min: parseFloat(record.Unloading_Chg_min).toFixed(2),
//                 Unloading_Chg: parseFloat(record.Unloading_Chg).toFixed(2),
//                 COD_Chg_min: parseFloat(record.COD_Chg_min).toFixed(2),
//                 COD_Chg: parseFloat(record.COD_Chg).toFixed(2),
//                 FOD_Chg_min: parseFloat(record.FOD_Chg_min).toFixed(2),
//                 FOD_Chg: parseFloat(record.FOD_Chg).toFixed(2),
//                 Handling_Chg_min: parseFloat(record.Handling_Chg_min).toFixed(2),
//                 Handling_Chg: parseFloat(record.Handling_Chg).toFixed(2),
//                 Packing_Chg_min: parseFloat(record.Packing_Chg_min).toFixed(2),
//                 Packing_Chg: parseFloat(record.Packing_Chg).toFixed(2),
//                 Warehousing_Chg_min: parseFloat(record.Warehousing_Chg_min).toFixed(2),
//                 Warehousing_Chg: parseFloat(record.Warehousing_Chg).toFixed(2),
//                 Demurrage_Chg_min: parseFloat(record.Demurrage_Chg_min).toFixed(2),
//                 Demurrage_Chg: parseFloat(record.Demurrage_Chg).toFixed(2),
//                 Shipment_Holding_Chg_min: parseFloat(record.Shipment_Holding_Chg_min).toFixed(2),
//                 Shipment_Holding_Chg: parseFloat(record.Shipment_Holding_Chg).toFixed(2),
//                 Mall_Delivery_Chg_min: parseFloat(record.Mall_Delivery_Chg_min).toFixed(2),
//                 Mall_Delivery_Chg: parseFloat(record.Mall_Delivery_Chg).toFixed(2),
//                 Time_Specific_Delivery_Chg_min: parseFloat(record.Time_Specific_Delivery_Chg_min).toFixed(2),
//                 Time_Specific_Delivery_Chg: parseFloat(record.Time_Specific_Delivery_Chg).toFixed(2),
//                 Appoiment_Delivery_Chg_min: parseFloat(record.Appoiment_Delivery_Chg_min).toFixed(2),
//                 Appoiment_Delivery_Chg: parseFloat(record.Appoiment_Delivery_Chg).toFixed(2),
//                 Special_Delivery_Chg_min: parseFloat(record.Special_Delivery_Chg_min).toFixed(2),
//                 Special_Delivery_Chg: parseFloat(record.Special_Delivery_Chg).toFixed(2),
//                 Order_Cancel_Chg_min: parseFloat(record.Order_Cancel_Chg_min).toFixed(2),
//                 Order_Cancel_Chg: parseFloat(record.Order_Cancel_Chg).toFixed(2),
//                 Address_Correction_Chg_min: parseFloat(record.Address_Correction_Chg_min).toFixed(2),
//                 Address_Correction_Chg: parseFloat(record.Address_Correction_Chg).toFixed(2),
//                 ReAttempt_Delivery_Chg_min: parseFloat(record.ReAttempt_Delivery_Chg_min).toFixed(2),
//                 ReAttempt_Delivery_Chg: parseFloat(record.ReAttempt_Delivery_Chg).toFixed(2),
//                 NDT_Chg_min: parseFloat(record.NDT_Chg_min).toFixed(2),
//                 NDT_Chg: parseFloat(record.NDT_Chg).toFixed(2),
//                 Union_Chg_min: parseFloat(record.Union_Chg_min).toFixed(2),
//                 Union_Chg: parseFloat(record.Union_Chg).toFixed(2),
//                 Other_Chg_min: parseFloat(record.Other_Chg_min).toFixed(2),
//                 Other_Chg: parseFloat(record.Other_Chg).toFixed(2),
//             }));

//             response.status = 0;
//             response.message = "Data Found";
//             response.count = records.length;
//             response.data = formattedData;
//         }

//         res.send(response);
//     } catch (err) {
//         console.error(err);
//         res.send({
//             status: 1,
//             message: err.message,
//             count: 0,
//             data: []
//         });
//     }
// };

const GetOtherChg = async (req, res) => {
    const { Vendor_Code } = req.query;

    let response = {
        status: 1,
        message: "Data Not Found",
        count: 0,
        data: []
    };

    try {
        let pool = await sql.connect(dbconfig);
        const query = `SELECT * FROM [dbo].[VendorChargesNew] WHERE Vendor_Code = @Vendor_Code`;

        const result = await pool.request()
            .input('Vendor_Code', sql.VarChar, Vendor_Code)
            .query(query);

        const records = result.recordset;

        if (records.length > 0) {
            const formattedData = records.map(record => ({
                Vendor_Code: record.Vendor_Code,
                AWB_Chg: parseFloat(record.AWB_Chg || 0).toFixed(2),
                MinTransit_Insurance_Chg: parseFloat(record.MinTransit_Insurance_Chg || 0).toFixed(2),
                Transit_Insurance_Chg: parseFloat(record.Transit_Insurance_Chg || 0).toFixed(2),
                FOV_Chg_min: parseFloat(record.FOV_Chg_min || 0).toFixed(2),
                FOV_Chg: parseFloat(record.FOV_Chg || 0).toFixed(2),
                Fuel_Chg: parseFloat(record.Fuel_Chg || 0).toFixed(2),
                ODA_Chg_min: parseFloat(record.ODA_Chg_min || 0).toFixed(2),
                ODA_Chg: parseFloat(record.ODA_Chg || 0).toFixed(2),
                COF_Chg_min: parseFloat(record.COF_Chg_min || 0).toFixed(2),
                COF_Chg: parseFloat(record.COF_Chg || 0).toFixed(2),
                Pickup_Chg_min: parseFloat(record.Pickup_Chg_min || 0).toFixed(2),
                Pickup_Chg: parseFloat(record.Pickup_Chg || 0).toFixed(2),
                Delivery_Chg_min: parseFloat(record.Delivery_Chg_min || 0).toFixed(2),
                Delivery_Chg: parseFloat(record.Delivery_Chg || 0).toFixed(2),
                Loading_Chg_min: parseFloat(record.Loading_Chg_min || 0).toFixed(2),
                Loading_Chg: parseFloat(record.Loading_Chg || 0).toFixed(2),
                Unloading_Chg_min: parseFloat(record.Unloading_Chg_min || 0).toFixed(2),
                Unloading_Chg: parseFloat(record.Unloading_Chg || 0).toFixed(2),
                COD_Chg_min: parseFloat(record.COD_Chg_min || 0).toFixed(2),
                COD_Chg: parseFloat(record.COD_Chg || 0).toFixed(2),
                FOD_Chg_min: parseFloat(record.FOD_Chg_min || 0).toFixed(2),
                FOD_Chg: parseFloat(record.FOD_Chg || 0).toFixed(2),
                Handling_Chg_min: parseFloat(record.Handling_Chg_min || 0).toFixed(2),
                Handling_Chg: parseFloat(record.Handling_Chg || 0).toFixed(2),
                Packing_Chg_min: parseFloat(record.Packing_Chg_min || 0).toFixed(2),
                Packing_Chg: parseFloat(record.Packing_Chg || 0).toFixed(2),
                Warehousing_Chg_min: parseFloat(record.Warehousing_Chg_min || 0).toFixed(2),
                Warehousing_Chg: parseFloat(record.Warehousing_Chg || 0).toFixed(2),
                Demurrage_Chg_min: parseFloat(record.Demurrage_Chg_min || 0).toFixed(2),
                Demurrage_Chg: parseFloat(record.Demurrage_Chg || 0).toFixed(2),
                Shipment_Holding_Chg_min: parseFloat(record.Shipment_Holding_Chg_min || 0).toFixed(2),
                Shipment_Holding_Chg: parseFloat(record.Shipment_Holding_Chg || 0).toFixed(2),
                Mall_Delivery_Chg_min: parseFloat(record.Mall_Delivery_Chg_min || 0).toFixed(2),
                Mall_Delivery_Chg: parseFloat(record.Mall_Delivery_Chg || 0).toFixed(2),
                Time_Specific_Delivery_Chg_min: parseFloat(record.Time_Specific_Delivery_Chg_min || 0).toFixed(2),
                Time_Specific_Delivery_Chg: parseFloat(record.Time_Specific_Delivery_Chg || 0).toFixed(2),
                Appoiment_Delivery_Chg_min: parseFloat(record.Appoiment_Delivery_Chg_min || 0).toFixed(2),
                Appoiment_Delivery_Chg: parseFloat(record.Appoiment_Delivery_Chg || 0).toFixed(2),
                Special_Delivery_Chg_min: parseFloat(record.Special_Delivery_Chg_min || 0).toFixed(2),
                Special_Delivery_Chg: parseFloat(record.Special_Delivery_Chg || 0).toFixed(2),
                Order_Cancel_Chg_min: parseFloat(record.Order_Cancel_Chg_min || 0).toFixed(2),
                Order_Cancel_Chg: parseFloat(record.Order_Cancel_Chg || 0).toFixed(2),
                Address_Correction_Chg_min: parseFloat(record.Address_Correction_Chg_min || 0).toFixed(2),
                Address_Correction_Chg: parseFloat(record.Address_Correction_Chg || 0).toFixed(2),
                ReAttempt_Delivery_Chg_min: parseFloat(record.ReAttempt_Delivery_Chg_min || 0).toFixed(2),
                ReAttempt_Delivery_Chg: parseFloat(record.ReAttempt_Delivery_Chg || 0).toFixed(2),
                NDT_Chg_min: parseFloat(record.NDT_Chg_min || 0).toFixed(2),
                NDT_Chg: parseFloat(record.NDT_Chg || 0).toFixed(2),
                Union_Chg_min: parseFloat(record.Union_Chg_min || 0).toFixed(2),
                Union_Chg: parseFloat(record.Union_Chg || 0).toFixed(2),
                Other_Chg_min: parseFloat(record.Other_Chg_min || 0).toFixed(2),
                Other_Chg: parseFloat(record.Other_Chg || 0).toFixed(2),
            }));

            response.status = 0;
            response.message = "Data Found";
            response.count = records.length;
            response.data = formattedData;
        }

        res.send(response);
    } catch (err) {
        console.error(err);
        res.send({
            status: 1,
            message: err.message,
            count: 0,
            data: []
        });
    }
};

const UpdateOtherChg = async (req, res) => {
    const chg = req.body;

    let response = {
        status: 1,
        message: "Failed",
        count: 0
    };

    try {
        let pool = await sql.connect(dbconfig);

        // Check if Vendor_Code exists
        const checkResult = await pool.request()
            .input('Vendor_Code', sql.VarChar, chg.Vendor_Code)
            .query("SELECT Id FROM [dbo].[VendorChargesNew] WHERE Vendor_Code = @Vendor_Code");

        if (checkResult.recordset.length > 0) {

            // Update the record
            const updateQuery = `
                UPDATE [dbo].[VendorChargesNew]
                SET
                    AWB_Chg = @AWB_Chg,
                    MinTransit_Insurance_Chg = @MinTransit_Insurance_Chg,
                    Transit_Insurance_Chg = @Transit_Insurance_Chg,
                    FOV_Chg_min = @FOV_Chg_min,
                    FOV_Chg = @FOV_Chg,
                    Fuel_Chg = @Fuel_Chg,
                    ODA_Chg_min = @ODA_Chg_min,
                    ODA_Chg = @ODA_Chg,
                    COF_Chg_min = @COF_Chg_min,
                    COF_Chg = @COF_Chg,
                    Pickup_Chg_min = @Pickup_Chg_min,
                    Pickup_Chg = @Pickup_Chg,
                    Delivery_Chg_min = @Delivery_Chg_min,
                    Delivery_Chg = @Delivery_Chg,
                    Loading_Chg_min = @Loading_Chg_min,
                    Loading_Chg = @Loading_Chg,
                    Unloading_Chg_min = @Unloading_Chg_min,
                    Unloading_Chg = @Unloading_Chg,
                    COD_Chg_min = @COD_Chg_min,
                    COD_Chg = @COD_Chg,
                    FOD_Chg_min = @FOD_Chg_min,
                    FOD_Chg = @FOD_Chg,
                    Handling_Chg_min = @Handling_Chg_min,
                    Handling_Chg = @Handling_Chg,
                    Packing_Chg_min = @Packing_Chg_min,
                    Packing_Chg = @Packing_Chg,
                    Warehousing_Chg_min = @Warehousing_Chg_min,
                    Warehousing_Chg = @Warehousing_Chg,
                    Demurrage_Chg_min = @Demurrage_Chg_min,
                    Demurrage_Chg = @Demurrage_Chg,
                    Shipment_Holding_Chg_min = @Shipment_Holding_Chg_min,
                    Shipment_Holding_Chg = @Shipment_Holding_Chg,
                    Mall_Delivery_Chg_min = @Mall_Delivery_Chg_min,
                    Mall_Delivery_Chg = @Mall_Delivery_Chg,
                    Time_Specific_Delivery_Chg_min = @Time_Specific_Delivery_Chg_min,
                    Time_Specific_Delivery_Chg = @Time_Specific_Delivery_Chg,
                    Appoiment_Delivery_Chg_min = @Appoiment_Delivery_Chg_min,
                    Appoiment_Delivery_Chg = @Appoiment_Delivery_Chg,
                    Special_Delivery_Chg_min = @Special_Delivery_Chg_min,
                    Special_Delivery_Chg = @Special_Delivery_Chg,
                    Order_Cancel_Chg_min = @Order_Cancel_Chg_min,
                    Order_Cancel_Chg = @Order_Cancel_Chg,
                    Address_Correction_Chg_min = @Address_Correction_Chg_min,
                    Address_Correction_Chg = @Address_Correction_Chg,
                    ReAttempt_Delivery_Chg_min = @ReAttempt_Delivery_Chg_min,
                    ReAttempt_Delivery_Chg = @ReAttempt_Delivery_Chg,
                    NDT_Chg_min = @NDT_Chg_min,
                    NDT_Chg = @NDT_Chg,
                    Union_Chg_min = @Union_Chg_min,
                    Union_Chg = @Union_Chg,
                    Other_Chg_min = @Other_Chg_min,
                    Other_Chg = @Other_Chg
                WHERE Vendor_Code = @Vendor_Code
            `;

            const request = pool.request();
            request.input('Vendor_Code', sql.VarChar, chg.Vendor_Code);
            request.input('AWB_Chg', sql.Decimal(18, 2), chg.AWB_Chg);
            request.input('MinTransit_Insurance_Chg', sql.Decimal(18, 2), chg.MinTransit_Insurance_Chg);
            request.input('Transit_Insurance_Chg', sql.Decimal(18, 2), chg.Transit_Insurance_Chg);
            request.input('FOV_Chg_min', sql.Decimal(18, 2), chg.FOV_Chg_min);
            request.input('FOV_Chg', sql.Decimal(18, 2), chg.FOV_Chg);
            request.input('Fuel_Chg', sql.Decimal(18, 2), chg.Fuel_Chg);
            request.input('ODA_Chg_min', sql.Decimal(18, 2), chg.ODA_Chg_min);
            request.input('ODA_Chg', sql.Decimal(18, 2), chg.ODA_Chg);
            request.input('COF_Chg_min', sql.Decimal(18, 2), chg.COF_Chg_min);
            request.input('COF_Chg', sql.Decimal(18, 2), chg.COF_Chg);
            request.input('Pickup_Chg_min', sql.Decimal(18, 2), chg.Pickup_Chg_min);
            request.input('Pickup_Chg', sql.Decimal(18, 2), chg.Pickup_Chg);
            request.input('Delivery_Chg_min', sql.Decimal(18, 2), chg.Delivery_Chg_min);
            request.input('Delivery_Chg', sql.Decimal(18, 2), chg.Delivery_Chg);
            request.input('Loading_Chg_min', sql.Decimal(18, 2), chg.Loading_Chg_min);
            request.input('Loading_Chg', sql.Decimal(18, 2), chg.Loading_Chg);
            request.input('Unloading_Chg_min', sql.Decimal(18, 2), chg.Unloading_Chg_min);
            request.input('Unloading_Chg', sql.Decimal(18, 2), chg.Unloading_Chg);
            request.input('COD_Chg_min', sql.Decimal(18, 2), chg.COD_Chg_min);
            request.input('COD_Chg', sql.Decimal(18, 2), chg.COD_Chg);
            request.input('FOD_Chg_min', sql.Decimal(18, 2), chg.FOD_Chg_min);
            request.input('FOD_Chg', sql.Decimal(18, 2), chg.FOD_Chg);
            request.input('Handling_Chg_min', sql.Decimal(18, 2), chg.Handling_Chg_min);
            request.input('Handling_Chg', sql.Decimal(18, 2), chg.Handling_Chg);
            request.input('Packing_Chg_min', sql.Decimal(18, 2), chg.Packing_Chg_min);
            request.input('Packing_Chg', sql.Decimal(18, 2), chg.Packing_Chg);
            request.input('Warehousing_Chg_min', sql.Decimal(18, 2), chg.Warehousing_Chg_min);
            request.input('Warehousing_Chg', sql.Decimal(18, 2), chg.Warehousing_Chg);
            request.input('Demurrage_Chg_min', sql.Decimal(18, 2), chg.Demurrage_Chg_min);
            request.input('Demurrage_Chg', sql.Decimal(18, 2), chg.Demurrage_Chg);
            request.input('Shipment_Holding_Chg_min', sql.Decimal(18, 2), chg.Shipment_Holding_Chg_min);
            request.input('Shipment_Holding_Chg', sql.Decimal(18, 2), chg.Shipment_Holding_Chg);
            request.input('Mall_Delivery_Chg_min', sql.Decimal(18, 2), chg.Mall_Delivery_Chg_min);
            request.input('Mall_Delivery_Chg', sql.Decimal(18, 2), chg.Mall_Delivery_Chg);
            request.input('Time_Specific_Delivery_Chg_min', sql.Decimal(18, 2), chg.Time_Specific_Delivery_Chg_min);
            request.input('Time_Specific_Delivery_Chg', sql.Decimal(18, 2), chg.Time_Specific_Delivery_Chg);
            request.input('Appoiment_Delivery_Chg_min', sql.Decimal(18, 2), chg.Appoiment_Delivery_Chg_min);
            request.input('Appoiment_Delivery_Chg', sql.Decimal(18, 2), chg.Appoiment_Delivery_Chg);
            request.input('Special_Delivery_Chg_min', sql.Decimal(18, 2), chg.Special_Delivery_Chg_min);
            request.input('Special_Delivery_Chg', sql.Decimal(18, 2), chg.Special_Delivery_Chg);
            request.input('Order_Cancel_Chg_min', sql.Decimal(18, 2), chg.Order_Cancel_Chg_min);
            request.input('Order_Cancel_Chg', sql.Decimal(18, 2), chg.Order_Cancel_Chg);
            request.input('Address_Correction_Chg_min', sql.Decimal(18, 2), chg.Address_Correction_Chg_min);
            request.input('Address_Correction_Chg', sql.Decimal(18, 2), chg.Address_Correction_Chg);
            request.input('ReAttempt_Delivery_Chg_min', sql.Decimal(18, 2), chg.ReAttempt_Delivery_Chg_min);
            request.input('ReAttempt_Delivery_Chg', sql.Decimal(18, 2), chg.ReAttempt_Delivery_Chg);
            request.input('NDT_Chg_min', sql.Decimal(18, 2), chg.NDT_Chg_min);
            request.input('NDT_Chg', sql.Decimal(18, 2), chg.NDT_Chg);
            request.input('Union_Chg_min', sql.Decimal(18, 2), chg.Union_Chg_min);
            request.input('Union_Chg', sql.Decimal(18, 2), chg.Union_Chg);
            request.input('Other_Chg_min', sql.Decimal(18, 2), chg.Other_Chg_min);
            request.input('Other_Chg', sql.Decimal(18, 2), chg.Other_Chg);

            await request.query(updateQuery);

            response.status = 0;
            response.message = "Rate Updated Successfully";
            response.count = 1;
        } else {
            response.message = "Vendor code does not exist. Rate not updated.";
        }

        res.send(response);
    } catch (err) {
        console.error(err);
        res.send({
            status: 1,
            message: err.message,
            count: 0
        });
    }
};

const PostRate = async (req, res) => {
    const rate = req.body;

    let response = {
        status: 1,
        message: "Failed",
        count: 0
    };

    try {
        let pool = await sql.connect(dbconfig);

        // Get Max Club_No and increment
        const clubNoResult = await pool.request()
            .query("SELECT ISNULL(MAX(Club_No), 0) AS Club_No FROM RateMaster");

        let Club_No = clubNoResult.recordset[0].Club_No + 1;

        // Insert into RateMaster
        const insertQuery = `
            INSERT INTO [dbo].[RateMaster]
            ([Club_No], [Vendor_Code], [Flag], [Mode_Code], [Orgin_Code], [Destination_Code], [Method], [Active_Date],
            [Closing_Date], [RatePerKG], [Weight], [Amount], [EDD], [DoxSpx])
            VALUES
            (@Club_No, @Vendor_Code, 'F', @Mode_Code, @Orgin_Code, @Destination_Code, 'Flat',
            @Active_Date, @Closing_Date, @RatePerKG, @Weight, @MinFreightAmt, @TAT_Days, 'Dox')
        `;

        await pool.request()
            .input('Club_No', sql.Int, Club_No)
            .input('Vendor_Code', sql.VarChar, rate.Vendor_Code)
            .input('Mode_Code', sql.VarChar, rate.Mode_Code)
            .input('Orgin_Code', sql.VarChar, rate.Orgin_Code)
            .input('Destination_Code', sql.VarChar, rate.Destination_Code)
            .input('Active_Date', sql.VarChar, rate.Active_Date) // adjust type if using DATE
            .input('Closing_Date', sql.VarChar, rate.Closing_Date) // adjust type if using DATE
            .input('RatePerKG', sql.Decimal(18,2), rate.RatePerKG)
            .input('Weight', sql.Decimal(18,2), rate.Weight)
            .input('MinFreightAmt', sql.Decimal(18,2), rate.MinFreightAmt)
            .input('TAT_Days', sql.Int, rate.TAT_Days)
            .query(insertQuery);

        response.status = 0;
        response.message = "Rate Posted Successfully";
        response.count = 1;

        res.send(response);

    } catch (err) {
        console.error(err);
        res.send({
            status: 1,
            message: err.message,
            count: 0
        });
    }
};

const PostInvoice = async (req, res) => {
    const { InvNo, InvVal, Remark, InvImag, OrderNo } = req.body;

    let response = {
        status: 1,
        message: "Invoice Not Saved",
        count: 0
    };

    try {
        let pool = await sql.connect(dbconfig);

        const query = `
            INSERT INTO [dbo].[Cust_Invoice]
            ([InvoiceNo], [InvoiceValue], [remark], [InvoiceImg], [OrderNo])
            VALUES (@InvNo, @InvVal, @Remark, @InvImag, @OrderNo)
        `;

        await pool.request()
            .input('InvNo', sql.VarChar, InvNo)
            .input('InvVal', sql.Decimal(18,2), InvVal)
            .input('Remark', sql.VarChar, Remark)
            .input('InvImag', sql.VarChar, InvImag)
            .input('OrderNo', sql.VarChar, OrderNo)
            .query(query);

        response.status = 0;
        response.message = "Invoice Saved Successfully";
        response.count = 1;

        res.send(response);

    } catch (err) {
        console.error(err);
        res.send({
            status: 1,
            message: err.message,
            count: 0
        });
    }
};

const GST = async (req, res) => {
    const { Vendor_Code, TotAmt, Customer_State } = req.body;

    let response = {
        status: 1,
        message: "GST Not Fetched",
        count: 0,
        CGST_Per: 0,
        SGST_Per: 0,
        IGST_Per: 0,
        CGST_Amt: 0,
        SGST_Amt: 0,
        IGST_Amt: 0
    };

    try {
        let pool = await sql.connect(dbconfig);

        const query = `
            SELECT GSTPER, State_code
            FROM vendormast
            WHERE vendor_code = @Vendor_Code
        `;

        const result = await pool.request()
            .input('Vendor_Code', sql.VarChar, Vendor_Code)
            .query(query);

        const records = result.recordset;

        if (records.length === 1) {
            const GSTPER = parseFloat(records[0].GSTPER);
            const Vendor_State = records[0].State_code;

            const CGST = GSTPER / 2;
            const SGST = GSTPER / 2;
            const IGST = GSTPER;

            const CGSTAmt = (TotAmt * CGST) / 100;
            const SGSTAmt = (TotAmt * SGST) / 100;
            const IGSTAmt = (TotAmt * IGST) / 100;

            if (Customer_State === Vendor_State) {
                response.CGST_Per = CGST.toFixed(2);
                response.SGST_Per = SGST.toFixed(2);
                response.IGST_Per = "0.00";
                response.CGST_Amt = CGSTAmt.toFixed(2);
                response.SGST_Amt = SGSTAmt.toFixed(2);
                response.IGST_Amt = "0.00";
            } else {
                response.CGST_Per = "0.00";
                response.SGST_Per = "0.00";
                response.IGST_Per = IGST.toFixed(2);
                response.CGST_Amt = "0.00";
                response.SGST_Amt = "0.00";
                response.IGST_Amt = IGSTAmt.toFixed(2);
            }

            response.message = "GST Fetched Successfully";
            response.status = 0;
            response.count = 1;
        } else {
            response.message = "Vendor not found";
            response.status = 1;
            response.count = 0;
        }

        res.send(response);

    } catch (err) {
        console.error(err);
        res.send({
            status: 1,
            message: err.message,
            count: 0,
            CGST_Per: 0,
            SGST_Per: 0,
            IGST_Per: 0,
            CGST_Amt: 0,
            SGST_Amt: 0,
            IGST_Amt: 0
        });
    }
};

const GetVendorAllRate = async (req, res) => {
    const { Vendor_Code } = req.query;

    let response = {
        status: 1,
        message: "Data Not Found",
        count: 0,
        data: []
    };

    try {
        let pool = await sql.connect(dbconfig);

        const query = `
            SELECT 
                v.club_no,
                v.orgin_code,
                d.destination_name as originname,
                v.destination_code,
                dd.destination_name,
                m.mode_name,
                v.mode_code,
                v.rateperkg,
                v.amount as MinFreightAmt,
                v.Weight as MinFreightWt,
                v.Active_Date,
                v.Closing_Date,
                v.EDD
            FROM ratemaster v
            JOIN DestinationMast d ON v.orgin_code = d.destination_code
            JOIN DestinationMast dd ON v.destination_code = dd.destination_code
            JOIN modemast m ON v.mode_code = m.mode_code
            WHERE v.vendor_code = @Vendor_Code
        `;

        const result = await pool.request()
            .input('Vendor_Code', sql.VarChar, Vendor_Code)
            .query(query);

        const records = result.recordset;

        if (records.length > 0) {
            const formattedData = records.map(record => ({
                ClubNo: record.club_no,
                TAT: record.EDD,
                orgin_code: record.orgin_code,
                orginname: record.originname,
                destination_code: record.destination_code,
                destination_name: record.destination_name,
                mode_name: record.mode_name,
                mode_code: record.mode_code,
                rateperkg: parseFloat(record.rateperkg).toFixed(2),
                MinFreightAmt: parseFloat(record.MinFreightAmt).toFixed(2),
                MinFreightWt: parseFloat(record.MinFreightWt).toFixed(2),
                Active_Date: record.Active_Date,
                Closing_Date: record.Closing_Date
            }));

            response.status = 0;
            response.message = "Data Found";
            response.count = records.length;
            response.data = formattedData;
        }

        res.send(response);

    } catch (err) {
        console.error(err);
        res.send({
            status: 1,
            message: err.message,
            count: 0,
            data: []
        });
    }
};

const GetVendorLoc = async (req, res) => {
    const { orgin_code, destination_code, Vendor_Code } = req.query;

    let response = {
        status: 1,
        message: "Data Not Found",
        count: 0,
        data: []
    };

    try {
        let pool = await sql.connect(dbconfig);

        const query = `
            SELECT 
                v.club_no,
                v.orgin_code,
                d.destination_name as originname,
                v.destination_code,
                dd.destination_name,
                m.mode_name,
                v.mode_code,
                v.rateperkg,
                v.amount as MinFreightAmt,
                v.Weight as MinFreightWt,
                v.Active_Date,
                v.Closing_Date,
                v.EDD
            FROM ratemaster v
            JOIN DestinationMast d ON v.orgin_code = d.destination_code
            JOIN DestinationMast dd ON v.destination_code = dd.destination_code
            JOIN modemast m ON v.mode_code = m.mode_code
            WHERE v.orgin_code = @orgin_code
                AND v.destination_code = @destination_code
                AND v.vendor_code = @Vendor_Code
        `;

        const result = await pool.request()
            .input('orgin_code', sql.VarChar, orgin_code)
            .input('destination_code', sql.VarChar, destination_code)
            .input('Vendor_Code', sql.VarChar, Vendor_Code)
            .query(query);

        const records = result.recordset;

        if (records.length > 0) {
            const formattedData = records.map(record => ({
                ClubNo: record.club_no,
                orgin_code: record.orgin_code,
                orginname: record.originname,
                destination_code: record.destination_code,
                destination_name: record.destination_name,
                mode_name: record.mode_name,
                mode_code: record.mode_code,
                rateperkg: parseFloat(record.rateperkg).toFixed(2),
                MinFreightAmt: parseFloat(record.MinFreightAmt).toFixed(2),
                MinFreightWt: parseFloat(record.MinFreightWt).toFixed(2),
                Active_Date: record.Active_Date,
                Closing_Date: record.Closing_Date,
                TAT: record.EDD
            }));

            response.status = 0;
            response.message = "Data Found";
            response.count = records.length;
            response.data = formattedData;
        }

        res.send(response);

    } catch (err) {
        console.error(err);
        res.send({
            status: 1,
            message: err.message,
            count: 0,
            data: []
        });
    }
};

const ModifyVRate = async (req, res) => {
    const modify = req.body;

    let response = {
        status: 1,
        message: "Update failed",
        count: 0
    };

    try {
        let pool = await sql.connect(dbconfig);

        const query = `
            UPDATE ratemaster 
            SET 
                orgin_code = @orgin_code,
                destination_code = @destination_code,
                RatePerKG = @rateperkg,
                Amount = @MinFreightAmt,
                Weight = @MinFreightWt,
                EDD = @TATDays,
                Active_Date = @Active_Date,
                Closing_date = @Closing_Date
            WHERE club_NO = @ClubNo
        `;

        await pool.request()
            .input('orgin_code', sql.VarChar, modify.orgin_code)
            .input('destination_code', sql.VarChar, modify.destination_code)
            .input('rateperkg', sql.Decimal(18,2), modify.rateperkg)
            .input('MinFreightAmt', sql.Decimal(18,2), modify.MinFreightAmt)
            .input('MinFreightWt', sql.Decimal(18,2), modify.MinFreightWt)
            .input('TATDays', sql.Int, modify.TATDays)
            .input('Active_Date', sql.VarChar, modify.Active_Date) // adjust to sql.Date if you store as date
            .input('Closing_Date', sql.VarChar, modify.Closing_Date)
            .input('ClubNo', sql.Int, modify.ClubNo)
            .query(query);

        response.status = 0;
        response.message = "Rate Updated Successfully";
        response.count = 1;

        res.send(response);

    } catch (err) {
        console.error(err);
        res.send({
            status: 1,
            message: err.message,
            count: 0
        });
    }
};

const VRateDelete = async (req, res) => {
    const { Vendor_code, ClubNo } = req.query;

    let response = {
        status: 1,
        message: "Rate Not Found",
        count: 0
    };

    try {
        let pool = await sql.connect(dbconfig);

        // Check if record exists
        const checkQuery = `
            SELECT * FROM RateMaster 
            WHERE club_No = @ClubNo AND vendor_code = @Vendor_code
        `;

        const checkResult = await pool.request()
            .input('ClubNo', sql.Int, ClubNo)
            .input('Vendor_code', sql.VarChar, Vendor_code)
            .query(checkQuery);

        if (checkResult.recordset.length === 1) {
            // Delete record
            const deleteQuery = `
                DELETE FROM RateMaster 
                WHERE club_No = @ClubNo AND vendor_code = @Vendor_code
            `;

            const deleteResult = await pool.request()
                .input('ClubNo', sql.Int, ClubNo)
                .input('Vendor_code', sql.VarChar, Vendor_code)
                .query(deleteQuery);

            response.count = deleteResult.rowsAffected[0];
            response.message = "Rate Deleted Successfully";
            response.status = 0;
        }

        res.send(response);

    } catch (err) {
        console.error(err);
        res.send({
            status: 1,
            message: err.message,
            count: 0
        });
    }
};

const GetCustInv = async (req, res) => {
    const { OrderNo } = req.query;

    let response = {
        status: 1,
        message: "Data Not Found",
        count: 0,
        data: []
    };

    try {
        let pool = await sql.connect(dbconfig);

        const query = `
            SELECT p.orderno,
                   p.awbno,
                   FORMAT(p.bookdate, 'dd/MM/yyyy') AS bookdate,
                   p.amount AS NetAmount,
                   p.totalamt AS Grandtotal,
                   p.total_gst AS totalGST,
                   p.qty,
                   p.rateperkg,
                   p.destination_code AS orderdesc,
                   p.origin_code AS orederorigin,
                   p.billno,
                   p.billdate,
                   p.chargedwt,
                   p.igst,
                   p.sgst,
                   p.cgst,
                   p.customer_code,
                   s.shipper_name,
                   s.add1,
                   s.add2,
                   s.pin,
                   s.email AS shipEmail,
                   s.phone,
                   s.gstno,
                   c.consignee_name,
                   c.consignee_add1,
                   c.consignee_add2,
                   c.consignee_email,
                   c.consignee_add3,
                   c.consignee_pin,
                   c.consignee_tel,
                   cd.destination_name AS consigneecity,
                   vm.logo,
                   vm.usedbillno,
                   vm.vendor_code,
                   vm.vendor_name,
                   vm.vendor_add1,
                   vm.vendor_add2,
                   vm.vendor_add3,
                   vm.vendor_pin,
                   vm.vendor_tel,
                   vm.vendor_hsnno,
                   vm.vendor_email,
                   vm.vendor_mobno1,
                   vm.gst,
                   vm.gstper,
                   vmd.destination_name AS vendorcity,
                   (SELECT TOP 1 logo FROM LocationMast) AS Companylogo,
                   cs.state_name AS consigneestate,
                   ss.state_name AS shipperstate,
                   sd.destination_name AS shipperCity,
                   cm.customer_name,
                   cm.customer_add1,
                   cm.customer_add2,
                   cm.customer_add3,
                   cm.customer_pin,
                   cm.customer_tel,
                   cm.customer_email,
                   cm.gstno AS CustomerGST,
                   cm.hsnno AS CustomerHSNNO,
                   cms.state_name AS customerStateName,
                   cmd.destination_name AS customerDestinationName
            FROM pickupentry p
            LEFT JOIN shippermast s ON p.shipper_name = s.shipper_code
            LEFT JOIN consigneemast c ON p.consignee_name = c.consignee_code
            LEFT JOIN vendormast vm ON p.vendor_code1 = vm.vendor_code
            LEFT JOIN customermast cm ON p.customer_code = cm.customer_code
            LEFT JOIN statemast cs ON c.state_code = cs.state_code
            LEFT JOIN statemast ss ON s.state_code = ss.state_code
            LEFT JOIN statemast cms ON cm.state_code = cms.state_code
            LEFT JOIN destinationmast cmd ON cm.location_code = cmd.destination_code
            LEFT JOIN destinationmast sd ON s.location_code = sd.destination_code
            LEFT JOIN destinationmast cd ON c.location_code = cd.destination_code
            LEFT JOIN destinationmast vmd ON vm.location_code = vmd.destination_code
            WHERE p.orderno = @OrderNo
        `;

        const result = await pool.request()
            .input('OrderNo', sql.VarChar, OrderNo)
            .query(query);

        const rows = result.recordset;

        if (rows.length === 1) {
            const dr = rows[0];

            let invoice = {
                orderNo: dr.orderno,
                Awbno: dr.awbno,
                origin: dr.orederorigin,
                destination: dr.orderdesc,
                BookDate: dr.bookdate,
                Qty: parseFloat(dr.qty).toFixed(2),
                RateperKg: parseFloat(dr.rateperkg).toFixed(2),
                ChargedWt: parseFloat(dr.chargedwt).toFixed(2),
                Net_Amount: parseFloat(dr.NetAmount).toFixed(2),
                GrandTotal: parseFloat(dr.Grandtotal).toFixed(2),
                TotalGST: parseFloat(dr.totalGST).toFixed(2),
                IGST: parseFloat(dr.igst).toFixed(2),
                SGST: parseFloat(dr.sgst).toFixed(2),
                CGST: parseFloat(dr.cgst).toFixed(2),
                VendorLogo: dr.logo,
                CompanyLogo: dr.Companylogo,
                BillNo: dr.billno,
                BillDate: dr.billdate,
                Consignee: [{
                    con_name: dr.consignee_name,
                    con_add1: dr.consignee_add1,
                    con_add2: dr.consignee_add2,
                    con_add3: dr.consignee_add3,
                    con_pin: dr.consignee_pin,
                    con_Tel: dr.consignee_tel,
                    con_State: dr.consigneestate,
                    con_City: dr.consigneecity,
                    con_Email: dr.consignee_email
                }],
                Shipper: [{
                    Shipper_name: dr.shipper_name,
                    Shipper_Add1: dr.add1,
                    Shipper_Add2: dr.add2,
                    Shipper_Pin: dr.pin,
                    Shipper_Tel: dr.phone,
                    Shipper_GST: dr.gstno,
                    Shipper_State: dr.shipperstate,
                    Shipper_City: dr.shipperCity,
                    Shipper_Email: dr.shipEmail
                }],
                Customer: [{
                    Customer_name: dr.customer_name,
                    Customer_Add1: dr.customer_add1,
                    Customer_Add2: dr.customer_add2,
                    Customer_Add3: dr.customer_add3,
                    Customer_Pin: dr.customer_pin,
                    Customer_Tel: dr.customer_tel,
                    Customer_Email: dr.customer_email,
                    Customer_GST: dr.CustomerGST,
                    Customer_HSN: dr.CustomerHSNNO,
                    Customer_State: dr.customerStateName,
                    Customer_City: dr.customerDestinationName
                }],
                Vendor: [{
                    Vendor_name: dr.vendor_name,
                    Vendor_Add1: dr.vendor_add1,
                    Vendor_Add2: dr.vendor_add2,
                    Vendor_Add3: dr.vendor_add3,
                    Vendor_Pin: dr.vendor_pin,
                    Vendor_Tel: dr.vendor_mobno1,
                    Vendor_Email: dr.vendor_email,
                    Vendor_GST: dr.gst,
                    Vendor_GSTPer: dr.gstper,
                    Vendor_HSN: dr.vendor_hsnno,
                    Vendor_City: dr.vendorcity
                }]
            };

            response.status = 0;
            response.message = "Data Found";
            response.count = 1;
            response.data.push(invoice);
        }

        res.send(response);

    } catch (err) {
        console.error(err);
        res.send({
            status: 1,
            message: err.message,
            count: 0,
            data: []
        });
    }
};

const GetAdminLogin = async (req, res) => {
    const { UserName, Password } = req.query;

    let response = {
        status: 1,
        message: "Login Failed",
        count: 0,
        data: []
    };

    try {
        let pool = await sql.connect(dbconfig);

        const query = `
            SELECT b.Branch_code, b.username, b.usertype, l.logo, l.companyname
            FROM branchmast b
            JOIN locationmast l ON b.branch_code = l.location_code
            WHERE b.username = @UserName AND b.password = @Password
        `;

        const result = await pool.request()
            .input('UserName', sql.VarChar, UserName)
            .input('Password', sql.VarChar, Password)
            .query(query);

        const rows = result.recordset;

        if (rows.length > 0) {
            response.status = 0;
            response.message = "Login Successful";
            response.count = rows.length;

            rows.forEach(dr => {
                response.data.push({
                    Branch_code: dr.Branch_code,
                    Username: dr.username,
                    Company_Name: dr.companyname,
                    Logo: dr.logo,
                    UserType: dr.usertype
                });
            });
        }

        res.send(response);

    } catch (err) {
        console.error(err);
        res.send({
            status: 1,
            message: err.message,
            count: 0,
            data: []
        });
    }
};



const NonActiveVendors = async (req, res) => {
    const response = {
        status: 1,
        message: "Data Not Found",
        count: 0,
        data: []
    };

    try {
        const pool = await sql.connect(dbconfig);

        const result = await pool.request()
            .query(`SELECT Vendor_code, Vendor_name, username, password 
                    FROM vendormast 
                    WHERE status != 'Active'`);

        const rows = result.recordset;

        if (rows.length > 0) {
            response.data = rows.map(row => ({
                Vendor_Code: row.Vendor_code,
                Vendor_Name: row.Vendor_name,
                Username: row.username,
                Password: row.password
            }));

            response.status = 0;
            response.message = "Data Found";
            response.count = rows.length;
        }

        res.send(response);

    } catch (err) {
        console.error(err);
        response.status = 1;
        response.message = err.message;
        response.count = 0;
        res.send(response);
    }
};

const VendorActivate = async (req, res) => {
    const { Vendor_code, Commission } = req.body;

    const response = {
        status: 1,
        message: "Vendor activation failed",
        count: 0
    };

    try {
        const pool = await sql.connect(dbconfig);

        await pool.request()
            .input('Vendor_code', sql.VarChar, Vendor_code)
            .input('Commission', sql.Decimal(18,2), Commission)
            .query(`UPDATE vendormast 
                    SET Status = 'Active', Commission = @Commission 
                    WHERE vendor_code = @Vendor_code`);

        response.status = 0;
        response.message = "Vendor Activated Successfully";
        response.count = 1;

        res.send(response);

    } catch (err) {
        console.error(err);
        response.status = 1;
        response.message = err.message;
        response.count = 0;
        res.send(response);
    }
};

const StockInsert = async (req, res) => {
    const { Vendor_code, Vendor_Name, StartStockNo } = req.body;

    const response = {
        status: 1,
        message: "Stock insertion failed",
        count: 0
    };

    try {
        const pool = await sql.connect(dbconfig);

        await pool.request()
            .input('Vendor_code', sql.VarChar, Vendor_code)
            .input('Vendor_Name', sql.VarChar, Vendor_Name)
            .input('StartStockNo', sql.VarChar, StartStockNo)
            .query(`INSERT INTO lrstock (Vendor_code, Vendor_Name, StartStockNo, CreatedDate, Type) 
                    VALUES (@Vendor_code, @Vendor_Name, @StartStockNo, GETDATE(), 'V')`);

        response.status = 0;
        response.message = `Stock Inserted of ${Vendor_Name} Successfully`;
        response.count = 1;

        res.send(response);

    } catch (err) {
        console.error(err);
        response.status = 1;
        response.message = err.message;
        response.count = 0;
        res.send(response);
    }
};

const GetAllVendorSales = async (req, res) => {
    const response = {
        status: 1,
        message: "Data Not Found",
        count: 0,
        data: []
    };

    try {
        const pool = await sql.connect(dbconfig);

        const result = await pool.request().query(`
            SELECT e.vendor_code1, v.Vendor_Name, SUM(e.TotalAmt) AS total_sales
            FROM entrymast e, vendormast v
            WHERE e.vendor_code1 = v.vendor_code
            GROUP BY v.Vendor_Name, e.vendor_code1;
        `);

        if (result.recordset.length > 0) {
            response.status = 0;
            response.message = "Data Found";
            response.count = result.recordset.length;

            response.data = result.recordset.map(row => ({
                Vendor_Code: row.vendor_code1,
                Vendor_Name: row.Vendor_Name,
                Sales: parseFloat(row.total_sales).toFixed(2)
            }));
        }

        res.send(response);

    } catch (err) {
        console.error(err);
        response.status = 1;
        response.message = err.message;
        response.count = 0;
        res.send(response);
    }
};

const GetPendingPayment = async (req, res) => {
    const response = {
        status: 1,
        message: "Data Not Found",
        count: 0,
        data: []
    };

    try {
        const pool = await sql.connect(dbconfig);

        const result = await pool.request().query(`
            SELECT e.awbno, e.vendor_code1, v.vendor_name, e.BillNo, e.BillDate, 
                   e.Amount as SubTotal, e.Total_GST, e.TotalAMt, e.Commission_Amt
            FROM entrymast e, vendormast v
            WHERE e.Commission_status = 'No' 
              AND e.Commission_paid = 0 
              AND e.vendor_code1 = v.vendor_code 
              AND BillNo != '0'
        `);

        if (result.recordset.length > 0) {
            response.status = 0;
            response.message = "Data Found";
            response.count = result.recordset.length;

            response.data = result.recordset.map(row => ({
                Awbno: row.awbno,
                Vendor_code: row.vendor_code1,
                Vendor_name: row.vendor_name,
                BillNo: row.BillNo,
                BillDate: row.BillDate,
                SubTotal: parseFloat(row.SubTotal).toFixed(2),
                Total_GST: parseFloat(row.Total_GST).toFixed(2),
                TotalAMt: parseFloat(row.TotalAMt).toFixed(2),
                Commission_Amt: parseFloat(row.Commission_Amt).toFixed(2)
            }));
        }

        res.send(response);

    } catch (err) {
        console.error(err);
        response.status = 1;
        response.message = err.message;
        response.count = 0;
        res.send(response);
    }
};

const GetPaidPayment = async (req, res) => {
    const response = {
        status: 1,
        message: "Data Not Found",
        count: 0,
        data: []
    };

    try {
        const pool = await sql.connect(dbconfig);

        const result = await pool.request().query(`
            SELECT e.awbno, e.vendor_code1, v.vendor_name, e.BillNo, e.BillDate, 
                   e.Amount as SubTotal, e.Total_GST, e.TotalAMt, e.Commission_Amt
            FROM entrymast e, vendormast v
            WHERE e.Commission_status = 'Paid' 
              AND e.vendor_code1 = v.vendor_code
        `);

        if (result.recordset.length > 0) {
            response.status = 0;
            response.message = "Data Found";
            response.count = result.recordset.length;

            response.data = result.recordset.map(row => ({
                Awbno: row.awbno,
                Vendor_code: row.vendor_code1,
                Vendor_name: row.vendor_name,
                BillNo: row.BillNo,
                BillDate: row.BillDate,
                SubTotal: parseFloat(row.SubTotal).toFixed(2),
                Total_GST: parseFloat(row.Total_GST).toFixed(2),
                TotalAMt: parseFloat(row.TotalAMt).toFixed(2),
                Commission_Amt: parseFloat(row.Commission_Amt).toFixed(2)
            }));
        }

        res.send(response);

    } catch (err) {
        console.error(err);
        response.status = 1;
        response.message = err.message;
        response.count = 0;
        res.send(response);
    }
};

const PostPayment = async (req, res) => {
    const { awbno, Vendor_code, Paid_Amt, PayType } = req.body;

    const response = {
        status: 1,
        message: "Enter Proper Amount",
        count: 0
    };

    try {
        const pool = await sql.connect(dbconfig);

        // Get Commission_amt for this awbno and vendor
        const result = await pool.request()
            .input('awbno', sql.VarChar, awbno)
            .input('Vendor_code', sql.VarChar, Vendor_code)
            .query(`
                SELECT Commission_amt 
                FROM entrymast 
                WHERE awbno = @awbno AND vendor_code1 = @Vendor_code
            `);

        if (result.recordset.length === 1) {
            const Commission_amt = parseFloat(result.recordset[0].Commission_amt).toFixed(2);

            if (Paid_Amt <= Commission_amt) {
                // Update entrymast with paid amount and pay type
                await pool.request()
                    .input('Paid_Amt', sql.Decimal(18,2), Paid_Amt)
                    .input('PayType', sql.VarChar, PayType)
                    .input('awbno', sql.VarChar, awbno)
                    .input('Vendor_code', sql.VarChar, Vendor_code)
                    .query(`
                        UPDATE entrymast
                        SET Commission_Paid = @Paid_Amt, 
                            PaymentType = @PayType, 
                            Commission_Status = 'Paid'
                        WHERE awbno = @awbno AND vendor_code1 = @Vendor_code
                    `);

                response.message = "Payment Done Successfully";
                response.count = 1;
                response.status = 0;
            }
        }

        res.send(response);

    } catch (err) {
        console.error(err);
        response.message = err.message;
        response.count = 0;
        response.status = 1;
        res.send(response);
    }
};


const GetCustWallet = async (req, res) => {
    const response = {
        status: 1,
        message: "Data Not Found",
        count: 0,
        data: []
    };

    try {
        const pool = await sql.connect(dbconfig);

        const result = await pool.request()
            .query(`
                SELECT customer_code, customer_name, walletbalance
                FROM customermast
            `);

        const rows = result.recordset;

        if (rows.length > 0) {
            response.data = rows.map(row => ({
                Customer_Code: row.customer_code,
                Customer_Name: row.customer_name,
                WalletAmt: parseFloat(row.walletbalance).toFixed(2)
            }));
            response.status = 0;
            response.message = "Data Found";
            response.count = rows.length;
        }

        res.send(response);

    } catch (err) {
        console.error(err);
        response.message = err.message;
        response.status = 1;
        res.send(response);
    }
};

const GetCustTran = async (req, res) => {
    const response = {
        status: 1,
        message: "Data Not Found",
        count: 0,
        data: []
    };

    try {
        const pool = await sql.connect(dbconfig);

        const result = await pool.request()
            .query(`
                SELECT p.Customer_code, c.customer_Name, p.TransactionDate, p.TransactionID, p.TransactionAmt, p.TransactionStatus
                FROM paymenttrans p
                JOIN customermast c ON p.customer_code = c.customer_code
                WHERE p.TransactionType = 2
            `);

        const rows = result.recordset;

        if (rows.length > 0) {
            response.data = rows.map(row => ({
                Customer_code: row.Customer_code,
                Customer_Name: row.customer_Name,
                TransactionDate: row.TransactionDate,
                TransactionID: row.TransactionID,
                TransactionStatus: row.TransactionStatus,
                TransactionAmt: parseFloat(row.TransactionAmt).toFixed(2)
            }));
            response.status = 0;
            response.message = "Data Found";
            response.count = rows.length;
        }

        res.send(response);

    } catch (err) {
        console.error("GetCustTran Error:", err);
        response.message = err.message;
        res.send(response);
    }
};

const GetCustStatusByDate = async (req, res) => {
    const { FromDt, ToDt } = req.body; 

    const response = {
        status: 1,
        message: "Data Not Found",
        count: 0,
        data: []
    };

    try {
        const pool = await sql.connect(dbconfig);

        const result = await pool.request()
            .input('FromDt', sql.VarChar, FromDt)
            .input('ToDt', sql.VarChar, ToDt)
            .query(`
                SELECT e.awbno, e.bookdate, e.customer_code, c.customer_name, e.vendor_code1, v.vendor_name, e.status
                FROM entrymast e
                JOIN customermast c ON e.customer_code = c.customer_code
                JOIN vendormast v ON e.vendor_code1 = v.vendor_code
                WHERE e.bookdate BETWEEN @FromDt AND @ToDt
            `);

        const rows = result.recordset;

        if (rows.length > 0) {
            response.data = rows.map(row => ({
                Customer_code: row.customer_code,
                Customer_Name: row.customer_name,
                Vendor_code: row.vendor_code1,
                Vendor_Name: row.vendor_name,
                Bookdate: row.bookdate,
                Awbno: row.awbno,
                Status: row.status
            }));
            response.status = 0;
            response.message = "Data Found";
            response.count = rows.length;
        }

        res.send(response);

    } catch (err) {
        console.error("GetCustStatusByDate Error:", err);
        response.message = err.message;
        res.send(response);
    }
};

const GetCustStatusByVendor = async (req, res) => {
    const { Vendor_code } = req.body; // Assuming POST request with Vendor_code in body

    const response = {
        status: 1,
        message: "Data Not Found",
        count: 0,
        data: []
    };

    try {
        const pool = await sql.connect(dbconfig);

        const result = await pool.request()
            .input('Vendor_code', sql.VarChar, Vendor_code)
            .query(`
                SELECT e.awbno, e.bookdate, e.customer_code, c.customer_name, e.vendor_code1, v.vendor_name, e.status
                FROM entrymast e
                JOIN customermast c ON e.customer_code = c.customer_code
                JOIN vendormast v ON e.vendor_code1 = v.vendor_code
                WHERE e.vendor_code1 = @Vendor_code
            `);

        const rows = result.recordset;

        if (rows.length > 0) {
            response.data = rows.map(row => ({
                Customer_code: row.customer_code,
                Customer_Name: row.customer_name,
                Vendor_code: row.vendor_code1,
                Vendor_Name: row.vendor_name,
                Bookdate: row.bookdate,
                Awbno: row.awbno,
                Status: row.status
            }));
            response.status = 0;
            response.message = "Data Found";
            response.count = rows.length;
        }

        res.send(response);

    } catch (err) {
        console.error("GetCustStatusByVendor Error:", err);
        response.message = err.message;
        res.send(response);
    }
};

const PostEmployee = async (req, res) => {
    const emp = req.body;

    const response = {
        status: 1,
        message: "Data Not Saved",
        count: 0
    };

    try {
        const pool = await sql.connect(dbconfig);

        // 1. Get max ID
        const maxIdResult = await pool.request()
            .query("SELECT ISNULL(MAX(ID),0) AS id FROM Employeemast");

        const Id = maxIdResult.recordset[0].id;
        const ID = Id + 1;

        // 2. Generate Employee code
        const empNamePart = emp.EmployeeName.substring(0, 3).toUpperCase();
        const Employee_code = `${ID}${empNamePart}`;

        // 3. Insert into EmployeeMast
        await pool.request()
            .input('Employee_Code', sql.VarChar, Employee_code)
            .input('Employee_Name', sql.VarChar, emp.EmployeeName)
            .input('Employee_Mobile', sql.VarChar, emp.EmployeePhone)
            .input('Employee_Active', sql.Bit, 1)
            .input('LOCATION_CODE', sql.VarChar, emp.EmployeeDestination)
            .input('Password', sql.VarChar, emp.Password)
            .input('Vendor_Code', sql.VarChar, emp.Vendor_code)
            .input('UserName', sql.VarChar, emp.Username)
            .query(`
                INSERT INTO [dbo].[EmployeeMast]
                ([Employee_Code],[Employee_Name],[Employee_Mobile],[Employee_Active],[LOCATION_CODE],[Password],[Vendor_Code],[UserName])
                VALUES
                (@Employee_Code,@Employee_Name,@Employee_Mobile,@Employee_Active,@LOCATION_CODE,@Password,@Vendor_Code,@UserName)
            `);

        // 4. Insert into LoginMast
        await pool.request()
            .input('Username', sql.VarChar, emp.Username)
            .input('Password', sql.VarChar, emp.Password)
            .input('Vendor_Code', sql.VarChar, emp.Vendor_code)
            .query(`
                INSERT INTO LoginMast (Username, Password, Status, Vendor_Code)
                VALUES (@Username, @Password, 0, @Vendor_Code)
            `);

        response.status = 0;
        response.message = "Data Saved Successfully";
        response.count = 1;

        res.send(response);

    } catch (err) {
        console.error("PostEmployee Error:", err);
        response.message = err.message;
        res.send(response);
    }
};

const GetEmployee = async (req, res) => {
    const { Vendor_code } = req.query;

    const response = {
        status: 1,
        message: "Data Not Found",
        count: 0,
        data: []
    };

    try {
        const pool = await sql.connect(dbconfig);

        const result = await pool.request()
            .input('Vendor_code', sql.VarChar, Vendor_code)
            .query(`
                SELECT 
                    e.Employee_Code,
                    e.Employee_Name,
                    e.Employee_Mobile,
                    e.LOCATION_CODE,
                    e.Password,
                    e.Vendor_Code,
                    e.UserName,
                    d.destination_name AS Employee_Dest
                FROM employeemast e
                INNER JOIN destinationmast d ON e.location_code = d.destination_code
                WHERE e.vendor_code = @Vendor_code
            `);

        const employees = result.recordset.map(row => ({
            Employee_code: row.Employee_Code,
            EmployeeName: row.Employee_Name,
            EmployeeDestination: row.Employee_Dest,
            EmployeePhone: row.Employee_Mobile,
            Username: row.UserName,
            Password: row.Password,
            Vendor_code: row.Vendor_Code
        }));

        if (employees.length > 0) {
            response.status = 0;
            response.message = "Data Found";
            response.count = employees.length;
            response.data = employees;
        }

        res.send(response);

    } catch (err) {
        console.error("GetEmployee Error:", err);
        response.message = err.message;
        res.send(response);
    }
};

// const UpdateEmployee = async (req, res) => {
//     const { Employee_code } = req.params;
//     const emp = req.body;

//     const response = {
//         status: 1,
//         message: "Data Not Updated",
//         count: 0
//     };

//     try {
//         const pool = await sql.connect(dbconfig);

//         const result = await pool.request()
//             .input('EmployeeName', sql.VarChar, emp.EmployeeName)
//             .input('EmployeePhone', sql.VarChar, emp.EmployeePhone)
//             .input('EmployeeDestination', sql.VarChar, emp.EmployeeDestination)
//             .input('Password', sql.VarChar, emp.Password)
//             .input('Username', sql.VarChar, emp.Username)
//             .input('Vendor_code', sql.VarChar, emp.Vendor_code)
//             .input('Employee_code', sql.VarChar, Employee_code)
//             .query(`
//                 UPDATE employeemast
//                 SET 
//                     employee_name = @EmployeeName,
//                     employee_mobile = @EmployeePhone,
//                     location_code = @EmployeeDestination,
//                     password = @Password,
//                     username = @Username
//                 WHERE vendor_code = @Vendor_code AND employee_code = @Employee_code
//             `);

//         if (result.rowsAffected[0] > 0) {
//             response.status = 0;
//             response.message = "Data Updated Successfully";
//             response.count = 1;
//         }

//         res.send(response);

//     } catch (err) {
//         console.error("UpdateEmployee Error:", err);
//         response.message = err.message;
//         res.send(response);
//     }
// };

// controllers/employeeController.js


// const updateEmployee = async (req, res) => {
//   const emp = req.body;
//   const Employee_code = req.params.Employee_code;

//   try {
//     const pool = await sql.connect(config);

//     const result = await pool.request()
//       .input('EmployeeName', sql.NVarChar, emp.EmployeeName)
//       .input('EmployeePhone', sql.NVarChar, emp.EmployeePhone)
//       .input('EmployeeDestination', sql.NVarChar, emp.EmployeeDestination)
//       .input('Password', sql.NVarChar, emp.Password)
//       .input('Username', sql.NVarChar, emp.Username)
//       .input('Vendor_code', sql.NVarChar, emp.Vendor_code)
//       .input('Employee_code', sql.NVarChar, Employee_code)
//       .query(`
//         UPDATE employeemast
//         SET employee_name = @EmployeeName,
//             employee_mobile = @EmployeePhone,
//             Location_code = @EmployeeDestination,
//             Password = @Password,
//             Username = @Username
//         WHERE vendor_code = @Vendor_code AND employee_code = @Employee_code
//       `);

//     res.json({
//       message: 'Data Updated Successfully',
//       status: 0,
//       count: result.rowsAffected[0]
//     });

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({
//       message: err.message,
//       status: 1,
//       count: 0
//     });
//   }
// };



// const deleteEmployee = async (req, res) => {
//     const { Vendor_code, Employee_code } = req.params;

//     try {
//         // Connect to database
//         let pool = await sql.connect(dbconfig.config);

//         // Execute delete query safely
//         await pool.request()
//             .input('Vendor_code', sql.VarChar, Vendor_code)
//             .input('Employee_code', sql.VarChar, Employee_code)
//             .query(`DELETE FROM employeemast WHERE vendor_code = @Vendor_code AND Employee_code = @Employee_code`);

//         // Response
//         res.json({
//             status: 0,
//             message: "Data Deleted Successfully",
//             count: 1
//         });

//     } catch (err) {
//         console.error(err);
//         res.json({
//             status: 1,
//             message: err.message,
//             count: 0
//         });
//     }
// };

const getVendorRate = async (req, res) => {
    try {
        // Connect to database
        let pool = await sql.connect(dbconfig.config);

        // Query
        let result = await pool.request().query(`
            SELECT v.club_no, v.vendor_Code, vv.Vendor_Name, v.orgin_code, d.destination_name as originname,
                   v.destination_code, dd.destination_name, m.mode_name, v.mode_code, v.rateperkg,
                   v.amount as MinFreightAmt, v.Weight as MinFreightWt, v.Active_Date, v.Closing_Date, v.EDD
            FROM ratemaster v
            JOIN vendormast vv ON v.vendor_code = vv.vendor_code
            JOIN DestinationMast d ON v.orgin_code = d.destination_code
            JOIN DestinationMast dd ON v.destination_code = dd.destination_code
            JOIN modemast m ON v.mode_code = m.mode_code
        `);

        const rows = result.recordset;

        if (rows.length > 0) {
            const data = rows.map(r => ({
                ClubNo: r.club_no,
                TAT: r.EDD,
                orgin_code: r.orgin_code,
                orginname: r.originname,
                Vendor_code: r.vendor_Code,
                Vendor_name: r.Vendor_Name,
                destination_code: r.destination_code,
                destination_name: r.destination_name,
                mode_name: r.mode_name,
                mode_code: r.mode_code,
                rateperkg: parseFloat(r.rateperkg).toFixed(2),
                MinFreightAmt: parseFloat(r.MinFreightAmt).toFixed(2),
                MinFreightWt: parseFloat(r.MinFreightWt).toFixed(2),
                Active_Date: r.Active_Date,
                Closing_Date: r.Closing_Date
            }));

            res.json({
                status: 0,
                message: "Data Found",
                count: data.length,
                data: data
            });
        } else {
            res.json({
                status: 1,
                message: "Data Not Found",
                count: 0,
                data: []
            });
        }

    } catch (err) {
        console.error(err);
        res.json({
            status: 1,
            message: err.message,
            count: 0,
            data: []
        });
    }
};

const getAllVendorDetails = async (req, res) => {
    try {
        let pool = await sql.connect(dbconfig.config);

        const result = await pool.request().query(`
            SELECT v.[ID], v.[Vendor_Code], v.[Vendor_Name], v.[Vendor_CName], v.[Vendor_Add1],
                   v.[Vendor_Add2], v.[Vendor_Add3], v.[Vendor_Pin], v.[Vendor_Tel], v.[Vendor_HSNNo],
                   v.[Vendor_eMail], v.[Vendor_Web], v.[Vendor_Fuel], v.[Vendor_MobNo1], v.[Vendor_MobNo2],
                   v.[sms], v.[Mail], v.[Vendor_fax], v.[GST], v.[GSTPer], v.[Commission], v.[Status],
                   v.[UsedBillNo], v.[logo], v.[Location_code], d.Destination_Name AS Location_Name,
                   v.[State_code], s.State_Name, v.[Country_code], c.[Country_Name], v.[Username],
                   v.[Password], v.[TAndCAgree], v.[fax], v.[AccountNumber], v.[AccountHolderName],
                   v.[IFSC_Code], v.[BankName], v.[ChequeImg]
            FROM [dbo].[VendorMast] v
            LEFT JOIN DestinationMast d ON v.Location_code = d.Destination_Code
            LEFT JOIN StateMast s ON v.State_code = s.State_code
            LEFT JOIN CountryMast c ON v.Country_Code = c.Country_Code
        `);

        const rows = result.recordset;

        if (rows.length > 0) {
            const data = rows.map(r => ({
                ID: r.ID,
                Vendor_Code: r.Vendor_Code,
                Vendor_Name: r.Vendor_Name,
                Vendor_CName: r.Vendor_CName,
                Vendor_Add1: r.Vendor_Add1,
                Vendor_Add2: r.Vendor_Add2,
                Vendor_Add3: r.Vendor_Add3,
                Vendor_Pin: r.Vendor_Pin,
                Vendor_Tel: r.Vendor_Tel,
                Vendor_Fax: r.Vendor_fax,
                Vendor_eMail: r.Vendor_eMail,
                Vendor_Web: r.Vendor_Web,
                Vendor_Fuel: r.Vendor_Fuel,
                Vendor_MobNo1: r.Vendor_MobNo1,
                Vendor_MobNo2: r.Vendor_MobNo2,
                sms: r.sms,
                Mail: r.Mail,
                fax: r.fax,
                GST: r.GST,
                GSTPer: r.GSTPer,
                Commission: r.Commission,
                Status: r.Status,
                logo: r.logo,
                Location_code: r.Location_code,
                Location_Name: r.Location_Name,
                State_code: r.State_code,
                State_Name: r.State_Name,
                Country_code: r.Country_code,
                Country_Name: r.Country_Name,
                Username: r.Username,
                Password: r.Password,
                TAndCAgree: r.TAndCAgree,
                AccountNumber: r.AccountNumber,
                AccountHolderName: r.AccountHolderName,
                IFSC_Code: r.IFSC_Code,
                BankName: r.BankName,
                ChequeImg: r.ChequeImg,
                StartInvoiceNo: r.UsedBillNo
            }));

            res.json({
                status: 0,
                message: "Data Found",
                count: data.length,
                data: data
            });
        } else {
            res.json({
                status: 1,
                message: "Data Not Found",
                count: 0,
                data: []
            });
        }

    } catch (err) {
        console.error(err);
        res.json({
            status: 1,
            message: err.message,
            count: 0,
            data: []
        });
    }
};

const generateOrder = async (req, res) => {
  console.log("Request Body:", req.body);

  try {
    // ✅ Step 1: Extract and Validate
    const { amount } = req.body;

    if (!amount || isNaN(amount)) {
      return res.status(400).json({
        status: 0,
        message: 'Invalid or missing amount',
        count: 1
      });
    }

    // ✅ Step 2: Prepare Razorpay order payload
    const payload = {
      amount: Math.ceil(amount * 100), // Razorpay accepts amount in paise
      currency: 'INR',
      receipt: '1',
      notes: {
        Branch: 'test',
        State: 'test1'
      }
    };

    // ✅ Step 3: Make API request to Razorpay
    const response = await axios.post('https://api.razorpay.com/v1/orders', payload, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Basic cnpwX3Rlc3RfZDBCOExtbnllRmNUM3Y6WXFHYnBrdm9oQUNCYXNmb3duaENpcjBB'
      }
    });

    // ✅ Step 4: Return response to frontend
    return res.status(200).json({
      status: 1,
      message: response.data.id,
      count: 1
    });

  } catch (error) {
    console.error('Error generating order:', error.message);
    return res.status(500).json({
      status: 0,
      message: error.message,
      count: 1
    });
  }
};

const BookingCancel = async (req, res) => {
  const { Order_No, AwbNo, Customer_code } = req.body;
  let response = {
    message: "Booking Not Cancelled",
    status: 1,
    count: 0
  };

  try {
    const pool = await sql.connect(dbconfig);

    // Step 1: Check if the booking exists with status 'OrderBooked'
    const checkResult = await pool.request()
      .input('OrderNo', sql.NVarChar, Order_No)
      .input('AwbNo', sql.NVarChar, AwbNo)
      .input('CustomerCode', sql.NVarChar, Customer_code)
      .query(`
        SELECT * FROM PickupEntry 
        WHERE OrderNo = @OrderNo 
          or Awbno = @AwbNo 
          AND Customer_Code = @CustomerCode 
          AND Status = 'OrderBooked'
      `);

    if (checkResult.recordset.length > 0) {
      // Step 2: Update the booking to 'PickupCancel'
      await pool.request()
        .input('OrderNo', sql.NVarChar, Order_No)
        .input('AwbNo', sql.NVarChar, AwbNo)
        .input('CustomerCode', sql.NVarChar, Customer_code)
        .query(`
          UPDATE PickupEntry 
          SET Status = 'PickupCancel' 
          WHERE OrderNo = @OrderNo 
            or Awbno = @AwbNo 
            AND Customer_Code = @CustomerCode 
            AND Status = 'OrderBooked'
        `);

      response = {
        message: "Booking Cancel Successfully",
        status: 0,
        count: 1
      };
    } else {
      response.message = "No matching booked order found";
    }

  } catch (err) {
    console.error('BookingCancel Error:', err.message);
    response.message = err.message;
  }

  res.json(response);
};
const getNoStockIssued = async (req, res) => {
  try {
    let pool = await sql.connect(dbconfig);

    const result = await pool.request().query(`
      SELECT vendor_code, vendor_name, vendor_add1, Vendor_add2, vendor_add3, Vendor_Pin, Vendor_MobNo1 
      FROM vendormast 
      WHERE vendor_code NOT IN (SELECT code FROM lrstock)
    `);

    const rows = result.recordset;

    if (rows.length > 0) {
      const data = rows.map(row => ({
        Vendor_code: row.vendor_code,
        Vendor_name: row.vendor_name,
        vendor_add1: row.vendor_add1,
        vendor_add2: row.Vendor_add2,
        vendor_add3: row.vendor_add3,
        vendor_Pin: row.Vendor_Pin,
        vendor_Mobile: row.Vendor_MobNo1
      }));

      res.json({
        status: 0,
        message: "Data Found",
        count: rows.length,
        data: data
      });
    } else {
      res.json({
        status: 1,
        message: "Data Not Found",
        count: 0,
        data: []
      });
    }
  } catch (err) {
    console.error("SQL Error:", err);
    res.status(500).json({
      status: 1,
      message: err.message,
      count: 0,
      data: []
    });
  }
};


// with Store procedure  =========================
const updateEmployee = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let consigneeCode= body.consigneeCode

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='CreateConsignee'){
            consigneeCode = (body.consigneeName).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('EmployeeName', sql.NVarChar(50), body.EmployeeName)
            .input('EmployeePhone', sql.NVarChar(50), body.EmployeePhone)
            .input('EmployeeDestination', sql.NVarChar(50), body.EmployeeDestination)
            .input('Password', sql.NVarChar(50), body.Password)
            .input('Username', sql.NVarChar(50), body.Username)
            .input('Vendor_code', sql.NVarChar(50), body.Vendor_code)
            .input('Employee_code', sql.NVarChar(50), body.Employee_code)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Ssp_UpdateEmployee');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        // return res.status(200).send({ status: status, message: message });
         return res.status(200).send({
            message: message,
            status: 0,   // fixed as per your required output
            count: 1
        });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};
const deleteEmployee = async function (req, res) {
    try {
        let query = req.query;
        let operation=query.operation
        // let vehicleCode= query.vehicleCode
        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
    //     if (operation =='CreateVehicle'){
    //         vehicleCode = (query.vehicleName).substring(0, 3)
    //    }
        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),query.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Vendor_code', sql.NVarChar(50), query.Vendor_code)
            .input('Employee_code', sql.NVarChar(50), query.Employee_code)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(100))
            .execute('Sp_DeleteEmployee');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const addVendore = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Vendor_Code= body.Vendor_Code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='CreateVendor'){
            Vendor_Code = (body.Vendor_Name).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Vendor_Code', sql.NVarChar(50), body.Vendor_Code)
            .input('Vendor_Name', sql.NVarChar(50), body.Vendor_Name)
            .input('Vendor_CName', sql.NVarChar(50), body.Vendor_CName)
            .input('Vendor_Add1', sql.NVarChar(50), body.Vendor_Add1)
            .input('Vendor_Add2', sql.NVarChar(50), body.Vendor_Add2)
            .input('Vendor_Add3', sql.NVarChar(50), body.Vendor_Add3)
            .input('Vendor_Pin', sql.NVarChar(50), body.Vendor_Pin)
            .input('Vendor_Tel', sql.NVarChar(50), body.Vendor_Tel)
            .input('Vendor_eMail', sql.NVarChar(50), body.Vendor_eMail)
            .input('Vendor_Web', sql.NVarChar(50), body.Vendor_Web)
            .input('Vendor_Fuel', sql.NVarChar(50), body.Vendor_Fuel)
            .input('Vendor_MobNo1', sql.NVarChar(50), body.Vendor_MobNo1)
            .input('Vendor_MobNo2', sql.NVarChar(50), body.Vendor_MobNo2)
            .input('sms', sql.NVarChar(50), body.sms)
            .input('Mail', sql.NVarChar(50), body.Mail)
            .input('fax', sql.NVarChar(20), body.fax)
            .input('GST', sql.NVarChar(20), body.GST)
            .input('GSTPer', sql.NVarChar(20), body.GSTPer)
            .input('logo', sql.NVarChar(sql.MAX), body.logo)
            .input('Location_Code', sql.NVarChar(50), body.Location_Code)
            .input('State_Code', sql.NVarChar(50), body.State_Code)
            .input('Country_Code', sql.NVarChar(50), body.Country_Code)
            .input('Username', sql.NVarChar(50), body.Username)
            .input('Password', sql.NVarChar(50), body.Password)
            .input('TAndCAgree', sql.NVarChar(50), body.TAndCAgree)
            .input('StartInvoiceNo', sql.NVarChar(50), body.StartInvoiceNo)
            .input('AccountNumber', sql.NVarChar(50), body.AccountNumber)
            .input('AccountHolderName', sql.NVarChar(50), body.AccountHolderName)
            .input('IFSC_Code', sql.NVarChar(50), body.IFSC_Code)
            .input('BankName', sql.NVarChar(50), body.BankName)
            .input('ChequeImg', sql.NVarChar(sql.MAX), body.ChequeImg)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_CreateVendore');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};
const GetAndDeleteVendor = async function (req, res) {
    try {
        let query = req.query;
        let operation=query.operation
        // let vehicleCode= query.vehicleCode
        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
    //     if (operation =='CreateVehicle'){
    //         vehicleCode = (query.vehicleName).substring(0, 3)
    //    }
        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),query.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Vendor_code', sql.NVarChar(50), query.Vendor_code)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(100))
            .execute('Sp_GetAndDeleteVendore');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const CreateCustomer = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Customer_code= body.Customer_code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='CreateCustomer'){
            Customer_code = (body.CUST_NAME).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Customer_code', sql.NVarChar(50), body.Customer_code)
            .input('CUST_NAME', sql.NVarChar(50), body.Customer_Name)
            .input('CUST_ADD1', sql.NVarChar(50), body.Add1)
            .input('CUST_ADD2', sql.NVarChar(50), body.Add2)
            .input('CUST_ADD3', sql.NVarChar(50), body.Add3)
            .input('CUST_PIN', sql.NVarChar(50), body.Pin)
            .input('CUST_EMAIL', sql.NVarChar(50), body.Email)
            .input('CUST_TEL', sql.NVarChar(50), body.Mobile)
            .input('CUST_GST', sql.NVarChar(50), body.GSTNO)
            .input('USERNAME', sql.NVarChar(50), body.Username)
            .input('PASSWORD', sql.NVarChar(50), body.Password)
            .input('LOCATION_CODE', sql.NVarChar(50), body.City)
            .input('State_Name', sql.NVarChar(50), body.State)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_CreateCustomer');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;
        let customerData = findData.recordset?.[0] || {};

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        // return res.status(200).send({ status: status, message: message });
         return res.status(200).send({
            message: message,
            status: status,
            count: 1,
            data: [customerData]
        });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};
const GetAndDeleteCustomer = async function (req, res) {
    try {
        let query = req.query;
        let operation=query.operation
        // let vehicleCode= query.vehicleCode
        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
    //     if (operation =='CreateVehicle'){
    //         vehicleCode = (query.vehicleName).substring(0, 3)
    //    }
        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),query.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Customer_Code', sql.NVarChar(50), query.Customer_Code)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(100))
            .execute('Sp_GetAndDeleteCustomer');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const DeleteDataByPickupBoys = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Vendor_Code= body.Vendor_Code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='CreatePickupBoy'){
            Vendor_Code = (body.Vendor_Name).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Vendor_Code', sql.NVarChar(50), body.Vendor_Code)
            .input('PickupBoy', sql.NVarChar(50), body.PickupBoy)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_UpdatePickupBoy');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const DeleteDataByPickupSheets = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Vendor_Code= body.Vendor_Code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='CreatePickupSheet'){
            Vendor_Code = (body.Vendor_Name).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Vendor_Code', sql.NVarChar(50), body.Vendor_Code)
            .input('PickupSheet', sql.NVarChar(50), body.PickupSheet)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_UpdatePickupSheets');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const DeleteDataByPickupSheetDates = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Vendor_Code= body.Vendor_Code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='CreatePickupSheet'){
            Vendor_Code = (body.Vendor_Name).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Vendor_Code', sql.NVarChar(50), body.Vendor_Code)
            .input('PickupDate', sql.NVarChar(50), body.PickupDate)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_UpdatePickupSheetDates');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const GetLogin = async function (req, res) {
    try {
        let query = req.query;
        let operation=query.operation

        let pool = await sql.connect(dbconfig.config);

        let threeDigit = operation.substring(0, 3)

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),query.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            // .input('CustomerCode', sql.NVarChar(50), query.customerCode)
            .input('Username', sql.NVarChar(50), query.username)
            .input('Password', sql.NVarChar(50), query.password)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_LoginUser');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};
const modifyPickups = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Vendor_Code= body.Vendor_Code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='CreateModifyPickup'){
            Vendor_Code = (body.Vendor_Name).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('remark', sql.NVarChar(50), body.remark)
            .input('pickupDate', sql.NVarChar(50), body.pickupDate)
            .input('pickupBoy', sql.NVarChar(50), body.pickupBoy)
            .input('awbno', sql.NVarChar(50), body.awbno)
            .input('pickupsheetno', sql.NVarChar(50), body.pickupsheetno)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_UpdateModifyPickup');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};
const removeAWBNOs = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Vendor_Code= body.Vendor_Code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='CreateModifyPickup'){
            Vendor_Code = (body.Vendor_Name).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('remark', sql.NVarChar(50), body.remark)
            .input('pickupDate', sql.NVarChar(50), body.pickupDate)
            .input('pickupBoy', sql.NVarChar(50), body.pickupBoy)
            .input('awbno', sql.NVarChar(50), body.awbno)
            .input('pickupsheetno', sql.NVarChar(50), body.pickupsheetno)
            .input('Vendor_code', sql.NVarChar(50), body.Vendor_code)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_UpdateRemoveAWBNO');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};
const getReportByDates = async function (req, res) {
    try {
        let query = req.query;
        let operation=query.operation

        let pool = await sql.connect(dbconfig.config);

        let threeDigit = operation.substring(0, 3)

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),query.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Vendor_code', sql.NVarChar(50), query.Vendor_code)
            .input('Fromdate', sql.NVarChar(50), query.Fromdate)
            .input('ToDate', sql.NVarChar(50), query.ToDate)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_GetReportByDate');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

// const GetVendorLocs = async function (req, res) {
//     try {
//         let query = req.query;
//         let operation=query.operation

//         let pool = await sql.connect(dbconfig.config);

//         let threeDigit = operation.substring(0, 3)

//         let findData = await pool.request()
//             // .input('inputName', sql.NVarChar(50),query.masterName)
//             .input('operationName', sql.NVarChar(50),operation)
//             .input('Vendor_code', sql.NVarChar(50), query.Vendor_code)
//             .input('orgin_code', sql.NVarChar(50), query.orgin_code)
//             .input('destination_code', sql.NVarChar(50), query.destination_code)
//             .output('ResultStatus', sql.Int)
//             .output('ResultMessage', sql.NVarChar(50))
//             .execute('Sp_GetReportByDate');

//         let status = findData.output.ResultStatus;
//         let message = findData.output.ResultMessage;

//         if (threeDigit == 'get') {
//             let result = findData.recordset;

//             if (result.length === 0) {
//                 return res.send({ status:0, message: 'Data not found' });
//             }
//             return res.status(200).send({ Data: result, status: status, message: message });
//         }
//         return res.status(200).send({ status: status, message: message });

//     } catch (error) {
//         return res.status(500).send({ status: 0, message: error.message });
//     }
// };

const GetVendorLocs = async function (req, res) {
    try {
        let query = req.query;

        let pool = await sql.connect(dbconfig.config);

        let findData = await pool.request()
            .input('Vendor_code', sql.NVarChar(50), query.Vendor_code)
            .input('orgin_code', sql.NVarChar(50), query.orgin_code)
            .input('destination_code', sql.NVarChar(50), query.destination_code)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_GetVendorLoc'); // fixed SP name

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;
        let result = findData.recordset;

        if (!result || result.length === 0) {
            return res.send({ status: 0, message: 'Data not found' });
        }

        return res.status(200).send({ Data: result, status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const ModifyVRates = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Vendor_Code= body.Vendor_Code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='CreateModifyPickup'){
            Vendor_Code = (body.Vendor_Name).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('ClubNo', sql.NVarChar(50), body.ClubNo)
            .input('orgin_code', sql.NVarChar(50), body.orgin_code)
            .input('destination_code', sql.NVarChar(50), body.destination_code)
            .input('rateperkg', sql.NVarChar(50), body.rateperkg)
            .input('MinFreightAmt', sql.NVarChar(50), body.MinFreightAmt)
            .input('MinFreightWt', sql.NVarChar(50), body.MinFreightWt)
            .input('TATDays', sql.NVarChar(50), body.TATDays)
            .input('Active_Date', sql.NVarChar(50), body.Active_Date)
            .input('Closing_Date', sql.NVarChar(50), body.Closing_Date)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_UpdateModifyVRate');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};
const PostRates = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        // let Vendor_Code= body.Vendor_Code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
      //   if (operation =='PostRate'){
      //       Vendor_Code = (body.Club_No).substring(0, 3)
      //  }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Club_No', sql.NVarChar(50), body.Club_No)
            .input('Vendor_Code', sql.NVarChar(50), body.Vendor_Code)
            .input('Mode_Code', sql.NVarChar(50), body.Mode_Code)
            .input('Orgin_Code', sql.NVarChar(50), body.Orgin_Code)
            .input('Destination_Code', sql.NVarChar(50), body.Destination_Code)
            .input('Active_Date', sql.NVarChar(50), body.Active_Date)
            .input('Closing_Date', sql.NVarChar(50), body.Closing_Date)
            .input('RatePerKG', sql.NVarChar(50), body.RatePerKG)
            .input('Weight', sql.NVarChar(50), body.Weight)
            .input('MinFreightAmt', sql.NVarChar(50), body.MinFreightAmt)
            .input('TAT_Days', sql.NVarChar(50), body.TAT_Days)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_CreateRate');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;
        let customerData = findData.recordset?.[0] || {};

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });
        //  return res.status(200).send({
        //     message: message,
        //     status: status,
        //     count: 1,
        //     data: [customerData]
        // });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const PostInvoices = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        // let Vendor_Code= body.Vendor_Code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
      //   if (operation =='PostRate'){
      //       Vendor_Code = (body.Club_No).substring(0, 3)
      //  }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('InvNo', sql.NVarChar(50), body.InvNo)
            .input('InvVal', sql.NVarChar(50), body.InvVal)
            .input('Remark', sql.NVarChar(50), body.Remark)
            .input('InvImag', sql.NVarChar(50), body.InvImag)
            .input('OrderNo', sql.NVarChar(50), body.OrderNo)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_CreateInvoice');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;
        let customerData = findData.recordset?.[0] || {};

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });
        //  return res.status(200).send({
        //     message: message,
        //     status: status,
        //     count: 1,
        //     data: [customerData]
        // });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const VRateDeletes = async function (req, res) {
    try {
        let query = req.query;
        let operation=query.operation
        // let vehicleCode= query.vehicleCode
        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
    //     if (operation =='CreateVehicle'){
    //         vehicleCode = (query.vehicleName).substring(0, 3)
    //    }
        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),query.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Vendor_code', sql.NVarChar(50), query.Vendor_code)
            .input('ClubNo', sql.NVarChar(50), query.ClubNo)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(100))
            .execute('Sp_VRateDelete');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const GetAdminLogins = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        // let vehicleCode= query.vehicleCode
        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
    //     if (operation =='CreateVehicle'){
    //         vehicleCode = (query.vehicleName).substring(0, 3)
    //    }
        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),query.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Username', sql.NVarChar(50), body.Username)
            .input('Password', sql.NVarChar(50), body.Password)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(100))
            .execute('Sp_GetAdminLogins');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const getAdminDashboards = async function (req, res) {
    try {
        let query = req.query;
        let operation=query.operation
        // let vehicleCode= query.vehicleCode
        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
    //     if (operation =='CreateVehicle'){
    //         vehicleCode = (query.vehicleName).substring(0, 3)
    //    }
        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),query.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            // .input('Username', sql.NVarChar(50), body.Username)
            // .input('Password', sql.NVarChar(50), body.Password)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(100))
            .execute('Sp_GetAdminDashboards');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};
const VendorActivates = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Vendor_Code= body.Vendor_Code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='CreateModifyPickup'){
            Vendor_Code = (body.Vendor_Name).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Vendor_code', sql.NVarChar(50), body.Vendor_code)
            .input('Commission', sql.NVarChar(50), body.Commission)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_UpdateVendorActivate');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const StockInserts = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        // let Customer_code= body.Customer_code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
      //   if (operation =='StockInsert'){
      //       Customer_code = (body.CUST_NAME).substring(0, 3)
      //  }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Vendor_code', sql.NVarChar(50), body.Vendor_code)
            .input('Vendor_Name', sql.NVarChar(50), body.Vendor_Name)
            .input('StartStockNo', sql.NVarChar(50), body.StartStockNo)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_CreateStockInsert');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;
        let customerData = findData.recordset?.[0] || {};

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        // return res.status(200).send({ status: status, message: message });
         return res.status(200).send({
            message: message,
            status: status,
            count: 1,
            data: [customerData]
        });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const PostPayments = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Vendor_Code= body.Vendor_Code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='CreateModifyPickup'){
            Vendor_Code = (body.Vendor_Name).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('awbno', sql.NVarChar(50), body.awbno)
            .input('Vendor_code', sql.NVarChar(50), body.Vendor_code)
            .input('Paid_Amt', sql.NVarChar(50), body.Paid_Amt)
            .input('PayType', sql.NVarChar(50), body.PayType)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_UpdatePostPayment');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};
const GetCustStatusByDates = async function (req, res) {
    try {
        let query = req.query;
        let operation=query.operation

        let pool = await sql.connect(dbconfig.config);

        let threeDigit = operation.substring(0, 3)

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),query.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Fromdate', sql.NVarChar(50), query.Fromdate)
            .input('ToDate', sql.NVarChar(50), query.ToDate)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_GetCustStatusByDate');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};
const PostEmployees = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Customer_code= body.Customer_code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='PostEmployee'){
            Customer_code = (body.EmployeeName).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('EmployeeName', sql.NVarChar(50), body.EmployeeName)
            .input('EmployeePhone', sql.NVarChar(50), body.EmployeePhone)
            .input('EmployeeDestination', sql.NVarChar(50), body.EmployeeDestination)
            .input('Password', sql.NVarChar(50), body.Password)
            .input('Vendor_code', sql.NVarChar(50), body.Vendor_code)
            .input('Username', sql.NVarChar(50), body.Username)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_PostEmployee');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;
        let customerData = findData.recordset?.[0] || {};

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        // return res.status(200).send({ status: status, message: message });
         return res.status(200).send({
            message: message,
            status: status,
            count: 1,
            data: [customerData]
        });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const postChargess = async function (req, res) {
    try {
        let body = req.body;

        let pool = await sql.connect(dbconfig.config);

        let findData = await pool.request()
            .input('Origin', sql.NVarChar(50), body.Origin)
            .input('Dest', sql.NVarChar(50), body.Dest) 
            .input('Vendor_Code', sql.NVarChar(50), body.Vendor_Code)
            .input('Mode', sql.NVarChar(50), body.Mode)
            .input('Consignee_Code', sql.NVarChar(50), body.Consignee_Code)
            .input('Actual_Wt', sql.NVarChar(50), body.Actual_Wt)
            .input('VolWt', sql.NVarChar(50), body.VolWt)
            .input('InvoiceVal', sql.NVarChar(50), body.InvoiceVal)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_PostCharges'); // fixed SP name

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;
        let result = findData.recordset;

        if (!result || result.length === 0) {
            return res.send({ status: 0, message: 'No charges founddd' });
        }

        return res.status(200).send({ Data: result, status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

// const postOrders = async (req, res) => {
//   const order = req.body;

//   try {
//     let pool = await sql.connect(dbconfig.config);
//     const request = pool.request();

//     // Pass all inputs
//     request.input('Vendor_code', sql.VarChar(50), order.Vendor_code);
//     request.input('Customer_COde', sql.VarChar(50), order.Customer_COde);
//     request.input('Shipper_name', sql.VarChar(200), order.Shipper_name);
//     request.input('Consignee_name', sql.VarChar(200), order.Consignee_name);
//     request.input('Consignee_tel', sql.VarChar(20), order.Consignee_tel);
//     request.input('Consignee_Pin', sql.VarChar(10), order.Consignee_Pin);
//     request.input('Booking_Date', sql.Date, order.Booking_Date);
//     request.input('PhoneNo', sql.VarChar(20), order.PhoneNo);
//     request.input('Mode_Code', sql.VarChar(50), order.Mode_Code);
//     request.input('Destination_Code', sql.VarChar(50), order.Destination_Code);
//     request.input('Origin_Code', sql.VarChar(50), order.Origin_Code);
//     request.input('Actual_Wt', sql.Decimal(18,2), order.Actual_Wt);
//     request.input('Qty', sql.Int, order.Qty);
//     request.input('Vol_Wt', sql.Decimal(18,2), order.Vol_Wt);
//     request.input('Charg_Wt', sql.Decimal(18,2), order.Charg_Wt);
//     request.input('RatePerKG', sql.Decimal(18,2), order.RatePerKG);
//     request.input('FuelCharges', sql.Decimal(18,2), order.FuelCharges);
//     request.input('FreightAmt', sql.Decimal(18,2), order.FreightAmt);
//     request.input('DcktCharges', sql.Decimal(18,2), order.DcktCharges);
//     request.input('FOVCharges', sql.Decimal(18,2), order.FOVCharges);
//     request.input('ODACharges', sql.Decimal(18,2), order.ODACharges);
//     request.input('PickupCharges', sql.Decimal(18,2), order.PickupCharges);
//     request.input('COFCharges', sql.Decimal(18,2), order.COFCharges);
//     request.input('DeliveryCharges', sql.Decimal(18,2), order.DeliveryCharges);
//     request.input('LoadingCharges', sql.Decimal(18,2), order.LoadingCharges);
//     request.input('UnloadingCharges', sql.Decimal(18,2), order.UnloadingCharges);
//     request.input('CODCharges', sql.Decimal(18,2), order.CODCharges);
//     request.input('FODCharges', sql.Decimal(18,2), order.FODCharges);
//     request.input('HandlingCharges', sql.Decimal(18,2), order.HandlingCharges);
//     request.input('PackingCharges', sql.Decimal(18,2), order.PackingCharges);
//     request.input('WareHousingCharges', sql.Decimal(18,2), order.WareHousingCharges);
//     request.input('DemurrageCharges', sql.Decimal(18,2), order.DemurrageCharges);
//     request.input('ShipHoldCharges', sql.Decimal(18,2), order.ShipHoldCharges);
//     request.input('MallDelCharges', sql.Decimal(18,2), order.MallDelCharges);
//     request.input('TimeSpecDElCharges', sql.Decimal(18,2), order.TimeSpecDElCharges);
//     request.input('AppointmentDElCharges', sql.Decimal(18,2), order.AppointmentDElCharges);
//     request.input('SpecialDelCharges', sql.Decimal(18,2), order.SpecialDelCharges);
//     request.input('OrderCancelCharges', sql.Decimal(18,2), order.OrderCancelCharges);
//     request.input('AddressCorrectionCharges', sql.Decimal(18,2), order.AddressCorrectionCharges);
//     request.input('reattmptdelCharges', sql.Decimal(18,2), order.reattmptdelCharges);
//     request.input('NDTCharges', sql.Decimal(18,2), order.NDTCharges);
//     request.input('UniounCharges', sql.Decimal(18,2), order.UniounCharges);
//     request.input('TransInsCharges', sql.Decimal(18,2), order.TransInsCharges);
//     request.input('OtherCharges', sql.Decimal(18,2), order.OtherCharges);
//     request.input('IGSTPer', sql.Decimal(18,2), order.IGSTPer);
//     request.input('CGSTPer', sql.Decimal(18,2), order.CGSTPer);
//     request.input('SGSTPer', sql.Decimal(18,2), order.SGSTPer);
//     request.input('IGST', sql.Decimal(18,2), order.IGST);
//     request.input('CGST', sql.Decimal(18,2), order.CGST);
//     request.input('SGST', sql.Decimal(18,2), order.SGST);
//     request.input('TotalAmt', sql.Decimal(18,2), order.TotalAmt);
//     request.input('SubTotal', sql.Decimal(18,2), order.SubTotal);
//     request.input('Total_GST', sql.Decimal(18,2), order.Total_GST);
//     request.input('TransactionType', sql.Int, order.TransactionType);
    

//     // Execute stored procedure
//     const result = await request.execute('sp_PostOrder1');
//     const dbData = result.recordset; 
//     console.log(dbData, "test")

//      if (result.rowsAffected) {

//              const billResult = await pool.request()
//         .input('Vendor_code', sql.VarChar(50), order.Vendor_code)
//         .query(`
//         SELECT 
//         SUBSTRING(l.location_code, 1, 3) 
//         + UPPER(SUBSTRING(v.vendor_code, 1, 3)) 
//         + CAST(v.usedBillNo AS VARCHAR(10)) AS BillNo,
//         v.Vendor_Name,
//         l.location_code,
//         v.commission,
//         v.usedBillNo,
//         v.Vendor_MobNo1
//         FROM vendormast v
//         JOIN locationmast l ON 1=1
//         WHERE v.usedBillNo IS NOT NULL
//         AND v.vendor_code = @Vendor_code
//         `);

//         const billData = billResult.recordset[0];

//         if (billData) {
//         const vendorName = billData.Vendor_Name;
//         const vendorPhone = billData.Vendor_MobNo1; // fallback if null
//         // const orderNo = order.OrderNo || "" // assuming orderNo is available from request
//         // const customerName = order.Customer_name || "" // assuming this comes from req.body

//               // msg = "Dear " + vendorName + " shipment is booked with Pickup Order No " + orderNo + " by customer " + Customer_Name + ".For any support mail us vendor@3plindia.com";
//            const msg = `Dear ${vendorName} Your Shipment Awb No. Has Been Delivered On  Received By  Pls Write Us For Any Support To vendor@3plindia.com`;
//             //const msg = `Dear ${vendorName} Your shipment is booked with Pickup Order No by customer .For any support mail us vendor@3plindia.com`;
//             const smsUrl = `https://kutility.org/app/smsapi/index.php?key=3632ADD00E2B00&campaign=XXXXXX&routeid=7&type=text&contacts=${vendorPhone}&senderid=TPLMIL&msg=${encodeURIComponent(msg)}&template_id=1707173149124811607&pe_id=1501596440000054980`;
//             //${orderNo}
//             // ${customerName} ${vendorPhone}
            
//             try {
//                console.log("Testing>>>>>>3")
//                 await fetch(smsUrl); 
//                 console.log("Testing>>>>>>4") // Node 18+ has native fetch
//             } catch (err) {
//                 console.error("SMS sending failed:", err.message);
//             }
//         }
//       }

//     // Send result
//     res.json({
//       message: "Order processed successfully",
//       data: result.recordsets
      
//     });

//   } catch (err) {
//     console.error("Error in postOrder1:", err);
//     res.status(500).json({ message: err.message });
//   }
// };
//==============
// const postOrders = async (req, res) => {
//   const order = req.body;

//   try {
//     let pool = await sql.connect(dbconfig.config);
//     const request = pool.request();

//     // Pass all inputs (make sure your stored proc expects the same names)
//     request.input("Vendor_code", sql.VarChar(50), order.Vendor_code);
//     request.input("Customer_COde", sql.VarChar(50), order.Customer_COde);
//     request.input("Shipper_name", sql.VarChar(200), order.Shipper_name);
//     request.input("Consignee_name", sql.VarChar(200), order.Consignee_name);
//     request.input("Consignee_tel", sql.VarChar(20), order.Consignee_tel);
//     request.input("Consignee_Pin", sql.VarChar(10), order.Consignee_Pin);
//     request.input("Booking_Date", sql.Date, order.Booking_Date);
//     request.input("PhoneNo", sql.VarChar(20), order.PhoneNo);
//     request.input("Mode_Code", sql.VarChar(50), order.Mode_Code);
//     request.input("Destination_Code", sql.VarChar(50), order.Destination_Code);
//     request.input("Origin_Code", sql.VarChar(50), order.Origin_Code);
//     request.input("Actual_Wt", sql.Decimal(18, 2), order.Actual_Wt);
//     request.input("Qty", sql.Int, order.Qty);
//     request.input("Vol_Wt", sql.Decimal(18, 2), order.Vol_Wt);
//     request.input("Charg_Wt", sql.Decimal(18, 2), order.Charg_Wt);
//     request.input("RatePerKG", sql.Decimal(18, 2), order.RatePerKG);
//     request.input("FuelCharges", sql.Decimal(18, 2), order.FuelCharges);
//     request.input("FreightAmt", sql.Decimal(18, 2), order.FreightAmt);
//     request.input("DcktCharges", sql.Decimal(18, 2), order.DcktCharges);
//     request.input("FOVCharges", sql.Decimal(18, 2), order.FOVCharges);
//     request.input("ODACharges", sql.Decimal(18, 2), order.ODACharges);
//     request.input("PickupCharges", sql.Decimal(18, 2), order.PickupCharges);
//     request.input("COFCharges", sql.Decimal(18, 2), order.COFCharges);
//     request.input("DeliveryCharges", sql.Decimal(18, 2), order.DeliveryCharges);
//     request.input("LoadingCharges", sql.Decimal(18, 2), order.LoadingCharges);
//     request.input("UnloadingCharges", sql.Decimal(18, 2), order.UnloadingCharges);
//     request.input("CODCharges", sql.Decimal(18, 2), order.CODCharges);
//     request.input("FODCharges", sql.Decimal(18, 2), order.FODCharges);
//     request.input("HandlingCharges", sql.Decimal(18, 2), order.HandlingCharges);
//     request.input("PackingCharges", sql.Decimal(18, 2), order.PackingCharges);
//     request.input("WareHousingCharges", sql.Decimal(18, 2), order.WareHousingCharges);
//     request.input("DemurrageCharges", sql.Decimal(18, 2), order.DemurrageCharges);
//     request.input("ShipHoldCharges", sql.Decimal(18, 2), order.ShipHoldCharges);
//     request.input("MallDelCharges", sql.Decimal(18, 2), order.MallDelCharges);
//     request.input("TimeSpecDElCharges", sql.Decimal(18, 2), order.TimeSpecDElCharges);
//     request.input("AppointmentDElCharges", sql.Decimal(18, 2), order.AppointmentDElCharges);
//     request.input("SpecialDelCharges", sql.Decimal(18, 2), order.SpecialDelCharges);
//     request.input("OrderCancelCharges", sql.Decimal(18, 2), order.OrderCancelCharges);
//     request.input("AddressCorrectionCharges", sql.Decimal(18, 2), order.AddressCorrectionCharges);
//     request.input("reattmptdelCharges", sql.Decimal(18, 2), order.reattmptdelCharges);
//     request.input("NDTCharges", sql.Decimal(18, 2), order.NDTCharges);
//     request.input("UniounCharges", sql.Decimal(18, 2), order.UniounCharges);
//     request.input("TransInsCharges", sql.Decimal(18, 2), order.TransInsCharges);
//     request.input("OtherCharges", sql.Decimal(18, 2), order.OtherCharges);
//     request.input("IGSTPer", sql.Decimal(18, 2), order.IGSTPer);
//     request.input("CGSTPer", sql.Decimal(18, 2), order.CGSTPer);
//     request.input("SGSTPer", sql.Decimal(18, 2), order.SGSTPer);
//     request.input("IGST", sql.Decimal(18, 2), order.IGST);
//     request.input("CGST", sql.Decimal(18, 2), order.CGST);
//     request.input("SGST", sql.Decimal(18, 2), order.SGST);
//     request.input("TotalAmt", sql.Decimal(18, 2), order.TotalAmt);
//     request.input("SubTotal", sql.Decimal(18, 2), order.SubTotal);
//     request.input("Total_GST", sql.Decimal(18, 2), order.Total_GST);
//     request.input("TransactionType", sql.Int, order.TransactionType);

//     // Execute stored procedure
//     const result = await request.execute("sp_PostOrder1");
//     const dbData = result.recordset; // main recordset

//     if (result.rowsAffected) {
//       // Fetch bill info
//       const billResult = await pool
//         .request()
//         .input("Vendor_code", sql.VarChar(50), order.Vendor_code)
//         .query(`
//           SELECT 
//             SUBSTRING(l.location_code, 1, 3) 
//             + UPPER(SUBSTRING(v.vendor_code, 1, 3)) 
//             + CAST(v.usedBillNo AS VARCHAR(10)) AS BillNo,
//             v.Vendor_Name,
//             l.location_code,
//             v.commission,
//             v.usedBillNo,
//             v.Vendor_MobNo1
//           FROM vendormast v
//           JOIN locationmast l ON 1=1
//           WHERE v.usedBillNo IS NOT NULL
//             AND v.vendor_code = @Vendor_code
//         `);
      
//         console.log("testing1>>>>")
//       const billData = billResult.recordset[0];
//       console.log("testing1>>>>",billData)

//       if (billData) {
//         console.log("testin>>>>")
//         const vendorName = billData.Vendor_Name;
//         const vendorPhone = billData.Vendor_MobNo1 || ""; // fallback
//         const orderNo = order.OrderNo || ""; // ensure not undefined
//         const customerName = order.Customer_name || ""; // ensure not undefined

//         const msg = `Dear ${vendorName}, shipment is booked with Pickup Order No ${orderNo} by customer ${customerName}. For any support mail us at vendor@3plindia.com`;

//         const smsUrl = `https://kutility.org/app/smsapi/index.php?key=3632ADD00E2B00&campaign=XXXXXX&routeid=7&type=text&contacts=${vendorPhone}&senderid=TPLMIL&msg=${encodeURIComponent(msg)}&template_id=1707173149124811607&pe_id=1501596440000054980`;

//         try {
//           await fetch(smsUrl);
//         } catch (err) {
//           console.error("SMS sending failed:", err.message);
//         }
//       }
//     }

//     // ✅ Send success response
//     res.json({
//       status: 0,
//       message: "Order processed successfully",
//       data: dbData || [],
//     });
//   } catch (err) {
//     console.error("Error in postOrders:", err);
//     res.status(500).json({
//       status: 1,
//       message: "Error posting order",
//       error: err.message,
//     });
//   }
// };

const PostShippers = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Customer_code= body.Customer_code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='PostShipper'){
            Customer_code = (body.Shipper_Name).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Shipper_Name', sql.NVarChar(50), body.Shipper_Name)
            .input('Add1', sql.NVarChar(50), body.Add1)
            .input('Add2', sql.NVarChar(50), body.Add2)
            .input('Add3', sql.NVarChar(50), body.Add3)
            .input('Pin', sql.NVarChar(50), body.Pin)
            .input('Email', sql.NVarChar(50), body.Email)
            .input('Mobile', sql.NVarChar(50), body.Mobile)
            .input('GSTNO', sql.NVarChar(50), body.GSTNO)
            .input('Customer_Code', sql.NVarChar(50), body.Customer_Code)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_PostShipper');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;
        let customerData = findData.recordset?.[0] || {};

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        // return res.status(200).send({ status: status, message: message });
         return res.status(200).send({
            message: message,
            status: status,
            count: 1,
            data: [customerData]
        });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const PostConsignees = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Customer_code= body.Customer_code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='PostConsignee'){
            Customer_code = (body.Consignee_Name).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Consignee_Name', sql.NVarChar(50), body.Consignee_Name)
            .input('Add1', sql.NVarChar(50), body.Add1)
            .input('Add2', sql.NVarChar(50), body.Add2)
            .input('Add3', sql.NVarChar(50), body.Add3)
            .input('Pin', sql.NVarChar(50), body.Pin)
            .input('Email', sql.NVarChar(50), body.Email)
            .input('Mobile', sql.NVarChar(50), body.Mobile)
            .input('GSTNO', sql.NVarChar(50), body.GSTNO)
            .input('Customer_Code', sql.NVarChar(50), body.Customer_Code)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_PostConsignee');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;
        let customerData = findData.recordset?.[0] || {};

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        // return res.status(200).send({ status: status, message: message });
         return res.status(200).send({
            message: message,
            status: status,
            count: 1,
            data: [customerData]
        });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const PostVolumetrics = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Customer_code= body.Customer_code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='PostVolumetric'){
            Customer_code = (body.Vendor_Code).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Vendor_Code', sql.NVarChar(50), body.Vendor_Code)
            .input('Mode_Code', sql.NVarChar(50), body.Mode_Code)
            .input('Length', sql.NVarChar(50), body.Length)
            .input('Width', sql.NVarChar(50), body.Width)
            .input('Height', sql.NVarChar(50), body.Height)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_PostVolumetric');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;
        let customerData = findData.recordset?.[0] || {};

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        // return res.status(200).send({ status: status, message: message });
         return res.status(200).send({
            message: message,
            status: status,
            count: 1,
            data: [customerData]
        });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

// const GetOTPs = async (req, res) => {
//     const { MobileNo } = req.query;

//     if (!MobileNo || MobileNo.length !== 10) {
//         return res.status(400).json({
//             status: 1,
//             message: 'Please provide valid 10-digit mobile number',
//             count: 0
//         });
//     }

//     const otp = Math.floor(1000 + Math.random() * 9000);
//     const msg = `Dear Customer, Your OTP for login is ${otp} valid for 2 minutes. Please do not share this OTP.\n\nRegards,\n3PL MANAGEMENT INDIA PRIVATE LIMITED\nEmail: marketing@3plindia.com`;

//     const smsUrl = `https://kutility.org/app/smsapi/index.php?key=3632ADD00E2B00&campaign=13613&routeid=7&type=text&contacts=${MobileNo}&senderid=TPLMIL&msg=${encodeURIComponent(msg)}&template_id=1507166627394903407&pe_id=1501596440000054980`;

//     try {
//         const smsResponse = await axios.get(smsUrl);
//         const msg_id = smsResponse.data.split('/')[1]?.trim() || 'NULL';

//         const pool = await sql.connect(dbconfig);
//         const request = pool.request();
//         request.input('MobileNo', sql.NVarChar(20), MobileNo);
//         request.input('OTP', sql.Int, otp);
//         request.input('MSG_ID', sql.NVarChar(100), msg_id);
//         request.output('Status', sql.Int);
//         request.output('Message', sql.NVarChar(200));

//         await request.execute('Sp_GetOTP');

//         const status = request.parameters.Status.value;
//         const message = request.parameters.Message.value;

//         res.json({
//             status,
//             message,
//             count: status === 0 ? 1 : 0,
//             data: status === 0
//                 ? {
//                     otp,
//                     MSG_ID: msg_id,
//                     MobileNo
//                 }
//                 : [],
//                 MobileNo
//         });

//     } catch (err) {
//         console.error(err);
//         res.status(500).json({
//             status: 1,
//             message: err.message,
//             count: 0
//         });
//     }
// };
const GetOTPs = async (req, res) => {
    const { MobileNo } = req.query;

    if (!MobileNo || MobileNo.length !== 10) {
        return res.status(400).json({
            status: 1,
            message: 'Please provide valid 10-digit mobile number',
            count: 0,
            data: [],
            MobileNo
        });
    }

    const otp = Math.floor(1000 + Math.random() * 9000);
    const msg = `Dear Customer, Your OTP for login is ${otp} valid for 2 minutes. Please do not share this OTP.\n\nRegards,\n3PL MANAGEMENT INDIA PRIVATE LIMITED\nEmail: marketing@3plindia.com`;

    const smsUrl = `https://kutility.org/app/smsapi/index.php?key=3632ADD00E2B00&campaign=13613&routeid=7&type=text&contacts=${MobileNo}&senderid=TPLMIL&msg=${encodeURIComponent(msg)}&template_id=1507166627394903407&pe_id=1501596440000054980`;

    try {
        const smsResponse = await axios.get(smsUrl);
        const msg_id = smsResponse.data?.split('/')?.[1]?.trim() || 'NULL';

        const pool = await sql.connect(dbconfig);
        const request = pool.request();
        request.input('MobileNo', sql.NVarChar(20), MobileNo);
        request.input('OTP', sql.Int, otp);
        request.input('MSG_ID', sql.NVarChar(100), msg_id);
        request.output('Status', sql.Int);
        request.output('Message', sql.NVarChar(200));

        await request.execute('Sp_GetOTP');

        const status = request.parameters.Status.value;
        const message = request.parameters.Message.value;

        res.json({
            message,
            status,
            count: status === 0 ? 1 : 0,
            data: status === 0
                ? [
                    {
                        otp,
                        MSG_ID: msg_id
                    }
                ]
                : [],
            MobileNo
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            status: 1,
            message: err.message,
            count: 0,
            data: [],
            MobileNo
        });
    }
};

const VerifyOTPs = async (req, res) => {
  const { OTP } = req.body;

  let response = {
    status: 1,
    message: "Invalid OTP",
    count: 0
  };

  try {
    if (!OTP) {
      response.message = "OTP and Msg_ID are required";
      return res.status(400).send(response);
    }

    let pool = await sql.connect(dbconfig.config);

    const result = await pool.request()
      .input("OTP", sql.Int, OTP)
      .input("Msg_ID", sql.NVarChar(100), Msg_ID)
      .execute("sp_VerifyOTP");

    if (result.recordset.length > 0) {
      response.status = 0;
      response.message = "OTP Verified";
      response.count = 1;
    }

    return res.status(200).send(response);

  } catch (error) {
    console.error("VerifyOTP Error:", error);
    response.message = error.message;
    return res.status(500).send(response);
  }
};

const PostTransactionCs = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Customer_code= body.Customer_code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='PostTransactionC'){
            Customer_code = (body.Customer_code).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Customer_code', sql.NVarChar(50), body.Customer_code)
            .input('Order_No', sql.NVarChar(50), body.Order_No)
            .input('TransactionID', sql.NVarChar(50), body.TransactionID)
            .input('TransactionType', sql.NVarChar(50), body.TransactionType)
            .input('TransactionAmt', sql.NVarChar(50), body.TransactionAmt)
             .input('TransactionStatus', sql.NVarChar(50), body.TransactionStatus)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_sp_PostTransactionC');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;
        let customerData = findData.recordset?.[0] || {};

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });
        //  return res.status(200).send({
        //     message: message,
        //     status: status,
        //     count: 1,
        //     data: [customerData]
        // });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const VendorRegisters = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Vendor_Code= body.Vendor_Code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='CreateVendor'){
            Vendor_Code = (body.Vendor_Name).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Vendor_Code', sql.NVarChar(50), body.Vendor_Code)
            .input('Vendor_Name', sql.NVarChar(50), body.Vendor_Name)
            .input('Vendor_CName', sql.NVarChar(50), body.Vendor_CName)
            .input('Vendor_Add1', sql.NVarChar(50), body.Vendor_Add1)
            .input('Vendor_Add2', sql.NVarChar(50), body.Vendor_Add2)
            .input('Vendor_Add3', sql.NVarChar(50), body.Vendor_Add3)
            .input('Vendor_Pin', sql.NVarChar(50), body.Vendor_Pin)
            .input('Vendor_Tel', sql.NVarChar(50), body.Vendor_Tel)
            .input('Vendor_eMail', sql.NVarChar(50), body.Vendor_eMail)
            .input('Vendor_Web', sql.NVarChar(50), body.Vendor_Web)
            .input('Vendor_Fuel', sql.NVarChar(50), body.Vendor_Fuel)
            .input('Vendor_MobNo1', sql.NVarChar(50), body.Vendor_MobNo1)
            .input('Vendor_MobNo2', sql.NVarChar(50), body.Vendor_MobNo2)
            .input('sms', sql.NVarChar(50), body.sms)
            .input('Mail', sql.NVarChar(50), body.Mail)
            .input('fax', sql.NVarChar(50), body.fax)
            .input('GST', sql.NVarChar(50), body.GST)
            .input('GSTPer', sql.NVarChar(50), body.GSTPer)
            .input('logo', sql.NVarChar(sql.MAX), body.logo)
            .input('Location_Code', sql.NVarChar(50), body.Location_Code)
            .input('State_Code', sql.NVarChar(50), body.State_Code)
            .input('Country_Code', sql.NVarChar(50), body.Country_Code)
            .input('Username', sql.NVarChar(50), body.Username)
            .input('Password', sql.NVarChar(50), body.Password)
            .input('TAndCAgree', sql.NVarChar(50), body.TAndCAgree)
            .input('StartInvoiceNo', sql.NVarChar(50), body.StartInvoiceNo)
            .input('AccountNumber', sql.NVarChar(50), body.AccountNumber)
            .input('AccountHolderName', sql.NVarChar(50), body.AccountHolderName)
            .input('IFSC_Code', sql.NVarChar(50), body.IFSC_Code)
            .input('BankName', sql.NVarChar(50), body.BankName)
            .input('ChequeImg', sql.NVarChar(sql.MAX), body.ChequeImg)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_CreateVendore');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;
        let customerData = findData.recordset?.[0] || {};

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });
        //  return res.status(200).send({
        //     message: message,
        //     status: status,
        //     count: 1,
        //     data: [customerData]
        // });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const PickupPendingDataByPickupBoyEs = async function (req, res) {
    try {
        let query = req.query;
        let operation=query.operation

        let pool = await sql.connect(dbconfig.config);

        let threeDigit = operation.substring(0, 3)

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),query.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Vendor_code', sql.NVarChar(50), query.Vendor_code)
            .input('username', sql.NVarChar(50), query.username)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_PickupPendingDataByPickupBoyE');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const SearchShipments = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation

        let pool = await sql.connect(dbconfig.config);

        let threeDigit = operation.substring(0, 3)

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),query.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Vendor_code', sql.NVarChar(50), body.Vendor_code)
            .input('AwbNo', sql.NVarChar(50), body.AwbNo)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_SearchShipment');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};
const CancelDones = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Vendor_Code= body.Vendor_Code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='CreateCancelDone'){
            Vendor_Code = (body.Vendor_Name).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Status', sql.NVarChar(50), body.Status)
            .input('CancelDate', sql.NVarChar(50), body.CancelDate)
            .input('Reason', sql.NVarChar(50), body.Reason)
            .input('Remark', sql.NVarChar(50), body.Remark)
            .input('PickupBoy', sql.NVarChar(50), body.PickupBoy)
            .input('AwbNo', sql.NVarChar(50), body.AwbNo)
            .input('PickupSheetNo', sql.NVarChar(50), body.PickupSheetNo)
            .input('Vendor_code', sql.NVarChar(50), body.Vendor_code)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_CancelDone');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const GSTs = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation

        let pool = await sql.connect(dbconfig.config);

        let threeDigit = operation.substring(0, 3)

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),query.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Vendor_Code', sql.NVarChar(50), body.Vendor_Code)
            .input('TotAmt', sql.NVarChar(50), body.TotAmt)
            .input('Customer_State', sql.NVarChar(50), body.Customer_State)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_Gst');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const BookingCancels = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        let Vendor_Code= body.Vendor_Code

        let pool = await sql.connect(dbconfig.config);
        let threeDigit = operation.substring(0, 3)
        if (operation =='CreateModifyPickup'){
            Vendor_Code = (body.CustomerCode).substring(0, 3)
       }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('OrderNo', sql.NVarChar(50), body.OrderNo)
            .input('AwbNo', sql.NVarChar(50), body.AwbNo)
            .input('CustomerCode', sql.NVarChar(50), body.CustomerCode)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_BookingCancel');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
        return res.status(200).send({ status: status, message: message });

    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const postOtherChgs = async function (req, res) {
    try {
        let body = req.body;
        let operation=body.operation
        // let Customer_code= body.Customer_code

        let pool = await sql.connect(dbconfig.config);
         let threeDigit = operation.substring(0, 3)
      //   if (operation =='PostConsignee'){
      //       Customer_code = (body.Consignee_Name).substring(0, 3)
      //  }

        let findData = await pool.request()
            // .input('inputName', sql.NVarChar(50),body.masterName)
            .input('operationName', sql.NVarChar(50),operation)
            .input('Vendor_Code', sql.NVarChar(50), body.Vendor_Code)
            .input('AWB_Chg', sql.NVarChar(50), body.AWB_Chg)
            .input('MinTransit_Insurance_Chg', sql.NVarChar(50), body.MinTransit_Insurance_Chg)
            .input('Transit_Insurance_Chg', sql.NVarChar(50), body.Transit_Insurance_Chg)
            .input('FOV_Chg_min', sql.NVarChar(50), body.FOV_Chg_min)
            .input('FOV_Chg', sql.NVarChar(50), body.FOV_Chg)
            .input('Fuel_Chg', sql.NVarChar(50), body.Fuel_Chg)
            .input('ODA_Chg_min', sql.NVarChar(50), body.ODA_Chg_min)
            .input('ODA_Chg', sql.NVarChar(50), body.ODA_Chg)
            .input('COF_Chg_min', sql.NVarChar(50), body.COF_Chg_min)
            .input('COF_Chg', sql.NVarChar(50), body.COF_Chg)
            .input('Pickup_Chg_min', sql.NVarChar(50), body.Pickup_Chg_min)
            .input('Pickup_Chg', sql.NVarChar(50), body.Pickup_Chg)
            .input('Delivery_Chg_min', sql.NVarChar(50), body.Delivery_Chg_min)
            .input('Delivery_Chg', sql.NVarChar(50), body.Delivery_Chg)
            .input('Loading_Chg_min', sql.NVarChar(50), body.Loading_Chg_min)
            .input('Loading_Chg', sql.NVarChar(50), body.Loading_Chg)
            .input('Unloading_Chg_min', sql.NVarChar(50), body.Unloading_Chg_min)
            .input('Unloading_Chg', sql.NVarChar(50), body.Unloading_Chg)
            .input('COD_Chg_min', sql.NVarChar(50), body.COD_Chg_min)
            .input('COD_Chg', sql.NVarChar(50), body.COD_Chg)
            .input('FOD_Chg_min', sql.NVarChar(50), body.FOD_Chg_min)
            .input('FOD_Chg', sql.NVarChar(50), body.FOD_Chg)
            .input('Handling_Chg_min', sql.NVarChar(50), body.Handling_Chg_min)
            .input('Handling_Chg', sql.NVarChar(50), body.Handling_Chg)
            .input('Packing_Chg_min', sql.NVarChar(50), body.Packing_Chg_min)
            .input('Packing_Chg', sql.NVarChar(50), body.Packing_Chg)
            .input('Warehousing_Chg_min', sql.NVarChar(50), body.Warehousing_Chg_min)
            .input('Warehousing_Chg', sql.NVarChar(50), body.Warehousing_Chg)
            .input('Demurrage_Chg_min', sql.NVarChar(50), body.Demurrage_Chg_min)
            .input('Demurrage_Chg', sql.NVarChar(50), body.Demurrage_Chg)
            .input('Shipment_Holding_Chg_min', sql.NVarChar(50), body.Shipment_Holding_Chg_min)
            .input('Shipment_Holding_Chg', sql.NVarChar(50), body.Shipment_Holding_Chg)
            .input('Mall_Delivery_Chg_min', sql.NVarChar(50), body.Mall_Delivery_Chg_min)
            .input('Mall_Delivery_Chg', sql.NVarChar(50), body.Mall_Delivery_Chg)
            .input('Time_Specific_Delivery_Chg_min', sql.NVarChar(50), body.Time_Specific_Delivery_Chg_min)
            .input('Time_Specific_Delivery_Chg', sql.NVarChar(50), body.Time_Specific_Delivery_Chg)
            .input('Appoiment_Delivery_Chg_min', sql.NVarChar(50), body.Appoiment_Delivery_Chg_min)
            .input('Appoiment_Delivery_Chg', sql.NVarChar(50), body.Appoiment_Delivery_Chg)
            .input('Special_Delivery_Chg_min', sql.NVarChar(50), body.Special_Delivery_Chg_min)
            .input('Special_Delivery_Chg', sql.NVarChar(50), body.Special_Delivery_Chg)
            .input('Order_Cancel_Chg_min', sql.NVarChar(50), body.Order_Cancel_Chg_min)
            .input('Order_Cancel_Chg', sql.NVarChar(50), body.Order_Cancel_Chg)
            .input('Address_Correction_Chg_min', sql.NVarChar(50), body.Address_Correction_Chg_min)
            .input('Address_Correction_Chg', sql.NVarChar(50), body.Address_Correction_Chg)
            .input('ReAttempt_Delivery_Chg_min', sql.NVarChar(50), body.ReAttempt_Delivery_Chg_min)
            .input('ReAttempt_Delivery_Chg', sql.NVarChar(50), body.ReAttempt_Delivery_Chg)
            .input('NDT_Chg_min', sql.NVarChar(50), body.NDT_Chg_min)
            .input('NDT_Chg', sql.NVarChar(50), body.NDT_Chg)
            .input('Union_Chg_min', sql.NVarChar(50), body.Union_Chg_min)
            .input('Union_Chg', sql.NVarChar(50), body.Union_Chg)
            .input('Other_Chg_min', sql.NVarChar(50), body.Other_Chg_min)
            .input('Other_Chg', sql.NVarChar(50), body.Other_Chg)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_PostOtherCharges');

        let status = findData.output.ResultStatus;
        let message = findData.output.ResultMessage;
        let customerData = findData.recordset?.[0] || {};

        if (threeDigit == 'get') {
            let result = findData.recordset;

            if (result.length === 0) {
                return res.send({ status:0, message: 'Data not found' });
            }
            return res.status(200).send({ Data: result, status: status, message: message });
        }
         return res.status(200).send({ status: status, message: message });


    } catch (error) {
        return res.status(500).send({ status: 0, message: error.message });
    }
};

const updateRunSheets = async (req, res) => {
    const pOD = req.body; // PODDone object

    try {
        // Connect to DB
        // let pool = await sql.connect(dbConfig);
        let pool = await sql.connect(dbconfig.config);

        // Call stored procedure
        let result = await pool.request()
            .input("AwbNo", sql.VarChar(50), pOD.awbno)
            .input("Status", sql.VarChar(50), pOD.status)
            .input("ReceName", sql.NVarChar(200), pOD.receName)
            .input("PodImage", sql.NVarChar(sql.MAX), pOD.podImage)
            .input("SignImage", sql.NVarChar(sql.MAX), pOD.signImage)
            .input("ReceNumber", sql.NVarChar(50), pOD.receNumber)
            .input("Sign", sql.Int, pOD.sign)
            .input("ReceRemark", sql.NVarChar(500), pOD.receRemark)
            .input("Reason", sql.NVarChar(200), pOD.reason)
            .input("OriginName", sql.NVarChar(200), pOD.originname)
            .execute("Sp_UpdateRunSheet1");

        const dbData = result.recordset[0]; // First row from SP
        
        // Send SMS if delivered
        if (pOD.status === "Delivered") {
            const msg = `Dear ${dbData.Customer_Name} Your Shipment Awb No. ${pOD.awbno} Has Been Delivered On ${new Date().toISOString().slice(0, 10)} Received By ${pOD.receName}, Pls Write Us For Any Support To vendor@3plindia.com`;
            const smsUrl = `https://kutility.org/app/smsapi/index.php?key=3632ADD00E2B00&campaign=XXXXXX&routeid=7&type=text&contacts=${dbData.Customer_Tel}&senderid=TPLMIL&msg=${encodeURIComponent(msg)}&template_id=1707173149124811607&pe_id=1501596440000054980`;

            try {
                await fetch(smsUrl); // Node 18+ has native fetch
            } catch (err) {
                console.error("SMS sending failed:", err.message);
            }
        }

        // Call SaveImageForPOD equivalent if needed
        // (You would implement this as a separate function in Node.js)
        // await saveImageForPOD(pOD.podImage, pOD.awbno, pOD.status === "Delivered" ? "POD" : "RTO");
        // await saveImageForPOD(pOD.signImage, pOD.awbno, "Sign");

        res.json({
            count: dbData.Count,
            message: dbData.Message,
            status: dbData.Status
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            status: 1,
            message: "Error updating Run Sheet",
            error: err.message
        });
    }
};


// const pickupGenerates = async (req, res) => {
//   const pickup = req.body;
//   const resp = {};
//   const PickupSheetNo = generateRandomString(5);
//   let Count = 0;

//   try {
//     let pool = await sql.connect(dbconfig.config);

//     // ✅ Get Employee Name once
//     let Username = "";
//     const empResult = await pool.request()
//       .input("Employee_code", sql.NVarChar, pickup.PickupBoy)
//       .query(`
//         SELECT Employee_Name
//         FROM employeemast
//         WHERE Employee_code = @Employee_code
//       `);

//     if (empResult.recordset.length > 0) {
//       Username = empResult.recordset[0].Employee_Name;
//     }

//     // ✅ Loop through AWB numbers
//     for (let i = 0; i < pickup.GetAwbNoList.length; i++) {
//       const AWB = pickup.GetAwbNoList[i];

//       // Update PickupEntry
//       const updatePickup = await pool.request()
//         .input("PickupDate", sql.NVarChar, pickup.PickupDate)
//         .input("PickupSheetNo", sql.NVarChar, PickupSheetNo)
//         .input("PickupBoy", sql.NVarChar, pickup.PickupBoy)
//         .input("Remark", sql.NVarChar, pickup.Remark)
//         .input("Username", sql.NVarChar, Username)
//         .input("AwbNo", sql.NVarChar, AWB.awbno)
//         .query(`
//           UPDATE PickupEntry
//           SET Status = 'PickupGenerate',
//               PickupDt = @PickupDate,
//               PickupSheetNo = @PickupSheetNo,
//               PickupBoy = @PickupBoy,
//               Remark = @Remark,
//               Username = @Username
//           WHERE awbno = @AwbNo
//         `);

//       Count += updatePickup.rowsAffected[0];

//       // Insert into TempPODEntry
//       await pool.request()
//         .input("AwbNo", sql.NVarChar, AWB.awbno)
//         .input("Remark", sql.NVarChar, pickup.Remark)
//         .input("DelvDt", sql.DateTime, null) // ✅ Use null for no date
//         .input("DelvTime", sql.NVarChar, pickup.DelvTime || "")
//         // .input("Destination_code", sql.NVarChar, pickup.Destination_code || "")
//         // .input("Destination_name", sql.NVarChar, pickup.Destination_name || "")
//         .input("upf", sql.NVarChar, "0")
//         .input("status", sql.NVarChar, "Out of Pickup")
//         .query(`
//           INSERT INTO TempPODEntry
//           (awbno, Remark, DelvDt, DelvTime, upf, status)
//           VALUES (@AwbNo, @Remark, CONVERT(date, GETDATE()), CONVERT(varchar(8), GETDATE(), 108), '0', 'Out of Pickup')
//         `);
//     }

//     resp.count = Count;
//     resp.message = `${Count} Airwaybill number(s) updated in PickupEntry and TempPODEntry successfully`;
//     resp.status = 0;
//     resp.PickupSheetNo = PickupSheetNo;

//   } catch (err) {
//     console.error(err);
//     resp.count = Count;
//     resp.message = err.message;
//     resp.status = 1;
//   }

//   res.json(resp);
// };

const getTracking = async function (req, res) {
    try {

        let query = req.query

        //  await sql.connect(dbconfig.config)
        let pool = await sql.connect(dbconfig.config);

        let findData = await sql.query(`select e.awbno,e.BookDate,e.Consignee_name,e.SenderRef,d.destination_Name,
          do.destination_name Origin_name, e.DelvDt,e.DelvTime,e.RecvName,e.Remark,e.RecvNature,e.VolumetricWt,e.T_Flag,
          p.Product_Name,m.mode_name,e.TelNo,e.Customer_Code,c.Customer_Name, e.Qty,e.Status,e.ActualWt,pi.Sign_img,pi.pod_img,
          e.VendorAwbNo1 from entrymast e
          left outer join DestinationMast d on e.destination_code = d.destination_code
          left outer join DestinationMast do on e.origin_code = do.destination_code
          left outer join ProductMast p on e.Product_Code = p.Product_Code
          left outer join modemast m on e.mode_code = m.mode_code
          left outer join CustomerMast c on e.Customer_Code = c.Customer_Code
          left outer join POD_image pi on pi.AwbNo = e.AwbNo
          where e.awbno = '${query.AwbNo}' order by e.DelvDt Desc, e.DelvTime Desc`)

        //   isnull(c.Customer_SMS,0) Customer_SMS,

        let Data = await sql.query(`select Awbno,DelvDt,DelvTime,Destination_Code,Destination_Name,Remark,Status from TempPOdEntry where Awbno='${query.AwbNo}'ORDER BY DelvTime DESC`)
        let record = Data.recordset
        //   
        var recordArr = []

        for (var i = 0; i < record.length; i++) {

            let obj = {
                Location: record[i].Destination_Name,
                Status: record[i].Remark,
                TimeStamp: record[i].DelvDt,
                PODTime: record[i].DelvTime,

            }
            recordArr.push(obj)
        }
        let result = findData.recordset
    
        let AWBNo = result[0].awbno
        let BookingDate = result[0].BookDate
        let Consignee = result[0].Consignee_name
        let CustomerCode = result[0].Customer_Code
        let Consignor = result[0].Customer_Name
        let Destination = result[0].destination_Name
        let Origin = result[0].Origin_name
        let Qty = result[0].Qty
        let Status = result[0].Status
        let actualWt = result[0].ActualWt
        let Volumetric = result[0].VolumetricWt
        let DeliveryDate = result[0].DelvDt
        let DeliveryTime = result[0].DelvTime
        let ReceiverName = result[0].RecvName 
        let Flag = result[0].T_Flag  
        let Product = result[0].Product_Name
        let Mode = result[0].mode_name
        let Remarks = result[0].Remark
        let Sign = result[0].RecvNature
        let TelNo = result[0].TelNo
        let VendorAwbno = result[0].VendorAwbNo1
        let SenderRef = result[0].SenderRef
        let Signimg = result[0].Sign_img
        let Podimg = result[0].pod_img
        let POD = recordArr


        if (result.length == 0) {
            return res.status(404).send({ status: 0, message: "Record Not Found", Count: result.length })
        }
        return res.status(200).send({
            Data:[{AWBNo, BookingDate, Consignee, CustomerCode, Consignor, Destination, Origin,
            Qty, Status, actualWt, Volumetric, DeliveryDate, DeliveryTime, ReceiverName,Flag,Remarks,
            Product,Mode, Sign, TelNo, VendorAwbno,SenderRef,Signimg,Podimg,POD}], status: 1, message: "Record Found", Count: result.length
        });

    } catch (error) {

        return res.status(500).send({ status: 1, message: error.message })
    }

}

const pickupGenerates = async (req, res) => {
    const { PickupBoy, PickupDate, Remark, GetAwbNoList } = req.body;

    if (!PickupBoy || !PickupDate || !GetAwbNoList || !Array.isArray(GetAwbNoList) || GetAwbNoList.length === 0) {
        return res.status(400).json({
            status: 1,
            message: "Missing required fields"
        });
    }

    // Convert AWB array to comma-separated string for SQL
    const AwbList = GetAwbNoList.map(item => item.awbno).join(",");

    try {
        let pool = await sql.connect(dbconfig.config); // ensure correct config

        const result = await pool.request()
            .input("PickupBoy", sql.NVarChar(50), PickupBoy)
            .input("PickupDate", sql.Date, PickupDate)
            .input("Remark", sql.NVarChar(200), Remark)
            .input("AwbList", sql.NVarChar(sql.MAX), AwbList)
            .execute("PickupGenerate");

        const data = result.recordset[0];

        res.json({
            status: data.status,
            message: data.message,
            count: data.count
        });

    } catch (err) {
        res.status(500).json({
            status: 1,
            message: err.message
        });
    }
};

const GetTrackResults = async (req, res) => {
  const { awbno } = req.query;

  let response = {
    status: 1,
    message: "Record Not Found",
    count: 0,
    data: []
  };

  if (!awbno) {
    response.message = "awbno is required";
    return res.status(400).send(response);
  }

  try {
    let pool = await sql.connect(dbconfig.config);

    // Execute stored procedure
    const result = await pool.request()
      .input("awbno", sql.NVarChar(50), awbno)
      .execute("Sp_GetTrackResult");

    const mainData = result.recordsets[0];
    const podData = result.recordsets[1];

    if (!mainData || mainData.length === 0) {
      return res.status(404).send(response);
    }

    const row = mainData[0];

    const dataItem = {
      AWBNo: row.awbno,
      OrderNo: row.orderno,
      BookingDate: row.BookDate
        ? new Date(row.BookDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
        : "-",
      Consignee: row.Consignee_name || "-",
      CustomerCode: row.Customer_Code || "-",
      Consignor: row.Customer_Name || "-",
      Destination: row.destination_Name || "-",
      Origin: row.Origin_name || "-",
      Qty: row.Qty !== null ? row.Qty.toString() : "-",
      Status: row.Status || "-",
      Weight: row.ActualWt !== null ? row.ActualWt.toString() : "-",
      Volumetric: row.VolumetricWt !== null ? row.VolumetricWt.toString() : "-",
      DeliveryDate: row.DelvDt || "-",
      DeliveryTime: row.DelvTime || "-",
      ReceiverName: row.RecvName || "-",
      Remarks: row.Remark || "-",
      Client: row.T_Flag || "-",
      Product: row.Product_Name || "-",
      Signatory: row.Sign || "-",
      TelNo: row.TelNo || "-",
      VendorAwbno: row.VendorAwbNo1 || "-",
      CustomerSms: row.Customer_SMS,
      SignImage: row.SignImage || "-",
      PodImage: row.PodImage || "-",
      POD: podData.map(pod => ({
        Location: pod.Destination_Name || "-",
        Status: pod.Remark || "-",
        TimeStamp: pod.DelvDt || "-",
        PODTime: pod.DelvTime || "-"
      }))
    };

    response.status = 0;
    response.message = "Record Found";
    response.count = 1;
    response.data.push(dataItem);

    return res.status(200).send(response);

  } catch (error) {
    console.error("GetTrackResult Error:", error);
    response.message = error.message;
    return res.status(500).send(response);
  }
};

// Reset Password with OTP
const ResetPasswordWithOTPB = async (req, res) => {
  const { OTP, Msg_ID, password, confirmPassword } = req.body;

  let response = {
    status: 1,
    message: "Invalid OTP",
    count: 0
  };

  try {
    if (!OTP || !Msg_ID || !password || !confirmPassword) {
      response.message = "OTP, Msg_ID, password and confirmPassword are required";
      return res.status(400).send(response);
    }

    if (password !== confirmPassword) {
      response.message = "Password and Confirm Password do not match";
      return res.status(400).send(response);
    }

    let pool = await sql.connect(dbconfig.config);

    // Hash password before storing
    const hashedPassword = await bcrypt.hash(password, 10);

    // Check OTP + Update password
    let result = await pool.request()
      .input("OTP", sql.Int, OTP)
      .input("Msg_ID", sql.NVarChar(100), Msg_ID)
      .input("NewPassword", sql.NVarChar(200), hashedPassword)
      .execute("Sp_ResetPasswordWithOTP");

    const dbResponse = result.recordset[0];

    if (dbResponse.Status === 1) {
      response.status = 0;
      response.message = dbResponse.Message;
      response.count = 1;
    } else {
      response.message = dbResponse.Message;
    }

    return res.status(200).send(response);

  } catch (error) {
    console.error("ResetPasswordWithOTP Error:", error);
    response.message = error.message;
    return res.status(500).send(response);
  }
};
// Reset Password with OTP
const ResetPasswordWithOTP = async (req, res) => {
  const { OTP, Msg_ID, password, confirmPassword } = req.body;

  let response = {
    status: 1,
    message: "Invalid OTP",
    count: 0
  };

  try {
    if (!OTP || !Msg_ID || !password || !confirmPassword) {
      response.message = "OTP, Msg_ID, password and confirmPassword are required";
      return res.status(400).send(response);
    }

    if (password !== confirmPassword) {
      response.message = "Password and Confirm Password do not match";
      return res.status(400).send(response);
    }

    let pool = await sql.connect(dbconfig.config);

    // ⚠️ Store plain text password (no hashing)
    let result = await pool.request()
      .input("OTP", sql.Int, OTP)
      .input("Msg_ID", sql.NVarChar(100), Msg_ID)
      .input("NewPassword", sql.NVarChar(200), password)
      .execute("Sp_ResetPasswordWithOTP");

    const dbResponse = result.recordset[0];

    if (dbResponse.Status === 1) {
      response.status = 0;
      response.message = dbResponse.Message;
      response.count = 1;
    } else {
      response.message = dbResponse.Message;
    }

    return res.status(200).send(response);

  } catch (error) {
    console.error("ResetPasswordWithOTP Error:", error);
    response.message = error.message;
    return res.status(500).send(response);
  }
};
//correct code
// const postOrders = async (req, res) => {
//   const order = req.body;
//   let response = {
//     message: "",
//     status: 1,
//     count: 0,
//     OrderNo: null,
//   };

//   try {
//     let pool = await sql.connect(dbconfig);

//     // 1. Take max orderno
//     let result = await pool
//       .request()
//       .query("SELECT ISNULL(MAX(Orderno),10000) AS Orderno FROM PickupEntry");
//     let orderno = result.recordset[0].Orderno;
//     let orderNo = orderno + 1;

//     // 2. Check vendor stock
//     let stock = await pool
//       .request()
//       .query(`SELECT awbno FROM lrstock WHERE code='${order.Vendor_code}'`);
//     if (stock.recordset.length === 0) {
//       response.message = "Right Now, This vendor is not available in service";
//       return res.json(response);
//     }
//     let awbno = stock.recordset[0].awbno;

//     // 3. Vendor details
//     let vendorQuery = `
//       SELECT SUBSTRING(l.location_code,1,3)
//         + UPPER(SUBSTRING(v.vendor_code,1,3))
//         + CAST(v.usedBillNo AS VARCHAR(10)) AS BillNo,
//         v.Vendor_Name,
//         l.location_code,
//         v.commission,
//         v.usedBillNo,
//         v.Vendor_MobNo1
//       FROM vendormast v
//       JOIN locationmast l ON 1=1
//       WHERE v.usedBillNo IS NOT NULL AND v.vendor_code='${order.Vendor_code}'`;

//     let vendorRes = await pool.request().query(vendorQuery);
//     let vendor = vendorRes.recordset[0];

//     let BillNo = vendor.BillNo;
//     let VendorPhoneNumber = vendor.Vendor_MobNo1;
//     let Vendor_Name = vendor.Vendor_Name;
//     let LocationCode = vendor.location_code;
//     let UserBill = vendor.usedBillNo;
//     let VendorCommision = parseFloat(vendor.commission);

//     // 4. Financial year
//     let now = new Date();
//     let currentYear = now.getFullYear();
//     let currentMonth = now.getMonth() + 1;
//     let financialYearStart = currentMonth > 3 ? currentYear : currentYear - 1;
//     let FinacialYr =
//       (financialYearStart % 100).toString().padStart(2, "0") +
//       ((financialYearStart + 1) % 100).toString().padStart(2, "0");
//     let FullBillNo = BillNo + FinacialYr;

//     let AmttoDeduct = (order.SubTotal / 100) * VendorCommision;
//     let Com_Amt = order.TotalAmt - AmttoDeduct;

//     // 5. Wallet Transaction
//     if (order.TransactionType == 1) {
//       let custRes = await pool
//         .request()
//         .query(
//           `SELECT WalletBalance,RedeemAmt,Customer_Name FROM CustomerMast WHERE Customer_Code='${order.Customer_COde}'`
//         );

//       if (custRes.recordset.length === 0) {
//         response.message = "Customer Not Registered";
//         return res.json(response);
//       }

//       let customer = custRes.recordset[0];
//       if (customer.WalletBalance < order.TotalAmt) {
//         response.message = "Insufficient balance in wallet";
//         return res.json(response);
//       }

//       let bal = customer.WalletBalance - order.TotalAmt;
//       let redeem = customer.RedeemAmt + order.TotalAmt;
//       let Customer_Name = customer.Customer_Name;

//       // insert PickupEntry
//       let insertPickup = `
//         INSERT INTO PickupEntry (
//           Location_code, OrderNo, Customer_code, Shipper_Name, Consignee_Name,
//           Consignee_Tel, Consignee_Pin, Bookdate, customer_tel, Mode_code, Destination_code,
//           Origin_code, ActualWt, Vendor_Code1, Qty, VolumetricWt, ChargedWt, RatePerkg,
//           FuelCharges, Rate, DcktCharges, FOVCharges, ODACharges, PickupCharges, COFCharges,
//           DeliveryCharges, LoadingCharges, UnloadingCharges, CODCharges, FODCharges,
//           HandlingCharges, PackingCharges, WareHousingCharges, DemurrageCharges, ShipHoldCharges,
//           MallDelCharges, TimeSpecDElCharges, AppointmentDElCharges, SpecialDelCharges,
//           OrderCancelCharges, AddressCorrectionCharges, ReattmptdelCharges, NDTCharges,
//           UniounCharges, TransInsCharges, OtherCharges, IGSTPer, CGSTPer, SGSTPer,
//           IGST, CGST, SGST, TotalAmt, Awbno, Transaction_Type, Status, Total_GST,
//           Amount, Commission_Per, Commission_Amt, BillNo, BillDate, BillFrom, BillTo, BillGenerate
//         ) VALUES (
//           '${LocationCode}', '${orderNo}', '${order.Customer_COde}', '${order.Shipper_name}',
//           '${order.Consignee_name}', '${order.Consignee_tel}', '${order.Consignee_Pin}',
//           '${order.Booking_Date}', '${order.PhoneNo}', '${order.Mode_Code}', '${order.Destination_Code}',
//           '${order.Origin_Code}', '${order.Actual_Wt}', '${order.Vendor_code}', '${order.Qty}',
//           '${order.Vol_Wt}', '${order.Charg_Wt}', '${order.RatePerKG}', '${order.FuelCharges}',
//           '${order.FreightAmt}', '${order.DcktCharges}', '${order.FOVCharges}', '${order.ODACharges}',
//           '${order.PickupCharges}', '${order.COFCharges}', '${order.DeliveryCharges}',
//           '${order.LoadingCharges}', '${order.UnloadingCharges}', '${order.CODCharges}', '${order.FODCharges}',
//           '${order.HandlingCharges}', '${order.PackingCharges}', '${order.WareHousingCharges}', '${order.DemurrageCharges}',
//           '${order.ShipHoldCharges}', '${order.MallDelCharges}', '${order.TimeSpecDElCharges}', '${order.AppointmentDElCharges}',
//           '${order.SpecialDelCharges}', '${order.OrderCancelCharges}', '${order.AddressCorrectionCharges}', '${order.reattmptdelCharges}',
//           '${order.NDTCharges}', '${order.UniounCharges}', '${order.TransInsCharges}', '${order.OtherCharges}',
//           '${order.IGSTPer}', '${order.CGSTPer}', '${order.SGSTPer}', '${order.IGST}', '${order.CGST}', '${order.SGST}',
//           '${order.TotalAmt}', '${awbno}', '${order.TransactionType}', 'OrderBooked', '${order.Total_GST}',
//           '${order.SubTotal}', '${VendorCommision}', '${Com_Amt}', '${FullBillNo}', GETDATE(), GETDATE(), GETDATE(), 1
//         )
//       `;
//       await pool.request().query(insertPickup);

//       // update stock
//       await pool
//         .request()
//         .query(
//           `UPDATE lrstock SET awbno=awbno+1 WHERE code='${order.Vendor_code}'`
//         );
//       if (UserBill != 0) {
//         await pool
//           .request()
//           .query(
//             `UPDATE vendormast SET UsedBillNo=UsedBillNo+1 WHERE Vendor_code='${order.Vendor_code}'`
//           );
//       }
//       await pool
//         .request()
//         .query(
//           `UPDATE CustomerMast SET WalletBalance='${bal}', RedeemAmt='${redeem}' WHERE Customer_code='${order.Customer_COde}'`
//         );

//       // send SMS
//       let msg = `Dear ${Vendor_Name} shipment is booked with Pickup Order No ${orderNo} by customer ${Customer_Name}.For any support mail us vendor@3plindia.com`;
//       let smsUrl = `https://kutility.org/app/smsapi/index.php?key=3632ADD00E2B00&campaign=XXXXXX&routeid=7&type=text&contacts=${VendorPhoneNumber}&senderid=TPLMIL&msg=${encodeURIComponent(
//         msg
//       )}&template_id=1707173149152555382&pe_id=1501596440000054980`;
//       await axios.get(smsUrl);

//       response.message = "Data Saved Successfully";
//       response.status = 0;
//       response.count = 1;
//       response.OrderNo = orderNo;
//     } else {
//       // COD / Non-Wallet Transaction
//       let insertPickup = `
//         INSERT INTO PickupEntry (
//           Location_code, OrderNo, Customer_code, Shipper_Name, Consignee_Name,
//           Consignee_Tel, Consignee_Pin, Bookdate, customer_tel, Mode_code, Destination_code,
//           Origin_code, ActualWt, Vendor_Code1, Qty, VolumetricWt, ChargedWt, RatePerkg,
//           FuelCharges, Rate, DcktCharges, FOVCharges, ODACharges, PickupCharges, COFCharges,
//           DeliveryCharges, LoadingCharges, UnloadingCharges, CODCharges, FODCharges,
//           HandlingCharges, PackingCharges, WareHousingCharges, DemurrageCharges, ShipHoldCharges,
//           MallDelCharges, TimeSpecDElCharges, AppointmentDElCharges, SpecialDelCharges,
//           OrderCancelCharges, AddressCorrectionCharges, ReattmptdelCharges, NDTCharges,
//           UniounCharges, TransInsCharges, OtherCharges, IGSTPer, CGSTPer, SGSTPer,
//           IGST, CGST, SGST, TotalAmt, Awbno, Transaction_Type, Status, Total_GST,
//           Amount, Commission_Per, Commission_Amt, BillNo, BillDate, BillFrom, BillTo, BillGenerate
//         ) VALUES (
//           '${LocationCode}', '${orderNo}', '${order.Customer_COde}', '${order.Shipper_name}',
//           '${order.Consignee_name}', '${order.Consignee_tel}', '${order.Consignee_Pin}',
//           '${order.Booking_Date}', '${order.PhoneNo}', '${order.Mode_Code}', '${order.Destination_Code}',
//           '${order.Origin_Code}', '${order.Actual_Wt}', '${order.Vendor_code}', '${order.Qty}',
//           '${order.Vol_Wt}', '${order.Charg_Wt}', '${order.RatePerKG}', '${order.FuelCharges}',
//           '${order.FreightAmt}', '${order.DcktCharges}', '${order.FOVCharges}', '${order.ODACharges}',
//           '${order.PickupCharges}', '${order.COFCharges}', '${order.DeliveryCharges}',
//           '${order.LoadingCharges}', '${order.UnloadingCharges}', '${order.CODCharges}', '${order.FODCharges}',
//           '${order.HandlingCharges}', '${order.PackingCharges}', '${order.WareHousingCharges}', '${order.DemurrageCharges}',
//           '${order.ShipHoldCharges}', '${order.MallDelCharges}', '${order.TimeSpecDElCharges}', '${order.AppointmentDElCharges}',
//           '${order.SpecialDelCharges}', '${order.OrderCancelCharges}', '${order.AddressCorrectionCharges}', '${order.reattmptdelCharges}',
//           '${order.NDTCharges}', '${order.UniounCharges}', '${order.TransInsCharges}', '${order.OtherCharges}',
//           '${order.IGSTPer}', '${order.CGSTPer}', '${order.SGSTPer}', '${order.IGST}', '${order.CGST}', '${order.SGST}',
//           '${order.TotalAmt}', '${awbno}', '${order.TransactionType}', 'OrderBooked', '${order.Total_GST}',
//           '${order.SubTotal}', '${VendorCommision}', '${Com_Amt}', '${FullBillNo}', GETDATE(), GETDATE(), GETDATE(), 1
//         )
//       `;
//       await pool.request().query(insertPickup);

//       await pool
//         .request()
//         .query(
//           `UPDATE lrstock SET awbno=awbno+1 WHERE code='${order.Vendor_code}'`
//         );
//       if (UserBill != 0) {
//         await pool
//           .request()
//           .query(
//             `UPDATE vendormast SET UsedBillNo=UsedBillNo+1 WHERE Vendor_code='${order.Vendor_code}'`
//           );
//       }

//       // send SMS
//       let msg = `Dear ${Vendor_Name} shipment is booked with Pickup Order No ${orderNo} by customer ${order.Customer_COde}.For any support mail us vendor@3plindia.com`;
//       let smsUrl = `https://kutility.org/app/smsapi/index.php?key=3632ADD00E2B00&campaign=XXXXXX&routeid=7&type=text&contacts=${VendorPhoneNumber}&senderid=TPLMIL&msg=${encodeURIComponent(
//         msg
//       )}&template_id=1707173149152555382&pe_id=1501596440000054980`;
//       await axios.get(smsUrl);

//       response.message = "Data Saved Successfully";
//       response.status = 0;
//       response.count = 1;
//       response.OrderNo = orderNo;
//     }

//     return res.json(response);
//   } catch (err) {
//     console.error(err);
//     response.message = err.message;
//     response.status = 1;
//     response.count = 0;
//     return res.json(response);
//   }
// };

const postOrders = async (req, res) => {
  const order = req.body;
  let response = {
    message: "",
    status: 1,
    count: 0,
    OrderNo: null,
  };

  // helper to handle null/undefined/empty → 0
  const safeNum = (val) =>
    val === null || val === undefined || val === "" ? 0 : val;

  try {
    let pool = await sql.connect(dbconfig);

    // 1. Take max orderno
    // let result = await pool
    //   .request()
    //   .query("SELECT ISNULL(MAX(Orderno),10000) AS Orderno FROM PickupEntry");
    // let orderno = result.recordset[0].Orderno;
    // let orderNo = orderno + 1;
    let orderNo;
while (true) {
  orderNo = Math.floor(1000 + Math.random() * 9000); // random 4-digit
  let exists = await pool
    .request()
    .query(`SELECT COUNT(*) AS cnt FROM PickupEntry WHERE OrderNo='${orderNo}'`);

  if (exists.recordset[0].cnt === 0) {
    break; // unique orderNo found
  }
}

    // 2. Check vendor stock
    let stock = await pool
      .request()
      .query(`SELECT awbno FROM lrstock WHERE code='${order.Vendor_code}'`);
    if (stock.recordset.length === 0) {
      response.message = "Right Now, This vendor is not available in service";
      return res.json(response);
    }
    let awbno = stock.recordset[0].awbno;

    // 3. Vendor details
    let vendorQuery = `
      SELECT SUBSTRING(l.location_code,1,3)
        + UPPER(SUBSTRING(v.vendor_code,1,3))
        + CAST(v.usedBillNo AS VARCHAR(10)) AS BillNo,
        v.Vendor_Name,
        l.location_code,
        v.commission,
        v.usedBillNo,
        v.Vendor_MobNo1
      FROM vendormast v
      JOIN locationmast l ON 1=1
      WHERE v.usedBillNo IS NOT NULL AND v.vendor_code='${order.Vendor_code}'`;

    let vendorRes = await pool.request().query(vendorQuery);
    let vendor = vendorRes.recordset[0];

    let BillNo = vendor.BillNo;
    let VendorPhoneNumber = vendor.Vendor_MobNo1;
    let Vendor_Name = vendor.Vendor_Name;
    let LocationCode = vendor.location_code;
    let UserBill = vendor.usedBillNo;
    let VendorCommision = parseFloat(vendor.commission);

    // 4. Financial year
    let now = new Date();
    let currentYear = now.getFullYear();
    let currentMonth = now.getMonth() + 1;
    let financialYearStart = currentMonth > 3 ? currentYear : currentYear - 1;
    let FinacialYr =
      (financialYearStart % 100).toString().padStart(2, "0") +
      ((financialYearStart + 1) % 100).toString().padStart(2, "0");
    let FullBillNo = BillNo + FinacialYr;

    let AmttoDeduct = (order.SubTotal / 100) * VendorCommision;
    let Com_Amt = order.TotalAmt - AmttoDeduct;

    // 5. Wallet Transaction
    if (order.TransactionType == 1) {
      let custRes = await pool
        .request()
        .query(
          `SELECT WalletBalance,RedeemAmt,Customer_Name FROM CustomerMast WHERE Customer_Code='${order.Customer_COde}'`
        );

      if (custRes.recordset.length === 0) {
        response.message = "Customer Not Registered";
        return res.json(response);
      }

      let customer = custRes.recordset[0];
      if (customer.WalletBalance < order.TotalAmt) {
        response.message = "Insufficient balance in wallet";
        return res.json(response);
      }

      let bal = customer.WalletBalance - order.TotalAmt;
      let redeem = customer.RedeemAmt + order.TotalAmt;
      let Customer_Name = customer.Customer_Name;

      // insert PickupEntry
      let insertPickup = `
        INSERT INTO PickupEntry (
          Location_code, OrderNo, Customer_code, Shipper_Name, Consignee_Name,
          Consignee_Tel, Consignee_Pin, Bookdate, customer_tel, Mode_code, Destination_code,
          Origin_code, ActualWt, Vendor_Code1, Qty, VolumetricWt, ChargedWt, RatePerkg,
          FuelCharges, Rate, DcktCharges, FOVCharges, ODACharges, PickupCharges, COFCharges,
          DeliveryCharges, LoadingCharges, UnloadingCharges, CODCharges, FODCharges,
          HandlingCharges, PackingCharges, WareHousingCharges, DemurrageCharges, ShipHoldCharges,
          MallDelCharges, TimeSpecDElCharges, AppointmentDElCharges, SpecialDelCharges,
          OrderCancelCharges, AddressCorrectionCharges, ReattmptdelCharges, NDTCharges,
          UniounCharges, TransInsCharges, OtherCharges, IGSTPer, CGSTPer, SGSTPer,
          IGST, CGST, SGST, TotalAmt, Awbno, Transaction_Type, Status, Total_GST,
          Amount, Commission_Per, Commission_Amt, BillNo, BillDate, BillFrom, BillTo, BillGenerate
        ) VALUES (
          '${LocationCode}', '${orderNo}', '${order.Customer_COde}', '${order.Shipper_name}',
          '${order.Consignee_name}', '${order.Consignee_tel}', '${order.Consignee_Pin}',
          '${order.Booking_Date}', '${order.PhoneNo}', '${order.Mode_Code}', '${order.Destination_Code}',
          '${order.Origin_Code}', ${safeNum(order.Actual_Wt)}, '${order.Vendor_code}', ${safeNum(order.Qty)},
          ${safeNum(order.Vol_Wt)}, ${safeNum(order.Charg_Wt)}, ${safeNum(order.RatePerKG)}, ${safeNum(order.FuelCharges)},
          ${safeNum(order.FreightAmt)}, ${safeNum(order.DcktCharges)}, ${safeNum(order.FOVCharges)}, ${safeNum(order.ODACharges)},
          ${safeNum(order.PickupCharges)}, ${safeNum(order.COFCharges)}, ${safeNum(order.DeliveryCharges)},
          ${safeNum(order.LoadingCharges)}, ${safeNum(order.UnloadingCharges)}, ${safeNum(order.CODCharges)}, ${safeNum(order.FODCharges)},
          ${safeNum(order.HandlingCharges)}, ${safeNum(order.PackingCharges)}, ${safeNum(order.WareHousingCharges)}, ${safeNum(order.DemurrageCharges)},
          ${safeNum(order.ShipHoldCharges)}, ${safeNum(order.MallDelCharges)}, ${safeNum(order.TimeSpecDElCharges)}, ${safeNum(order.AppointmentDElCharges)},
          ${safeNum(order.SpecialDelCharges)}, ${safeNum(order.OrderCancelCharges)}, ${safeNum(order.AddressCorrectionCharges)}, ${safeNum(order.reattmptdelCharges)},
          ${safeNum(order.NDTCharges)}, ${safeNum(order.UniounCharges)}, ${safeNum(order.TransInsCharges)}, ${safeNum(order.OtherCharges)},
          ${safeNum(order.IGSTPer)}, ${safeNum(order.CGSTPer)}, ${safeNum(order.SGSTPer)}, ${safeNum(order.IGST)}, ${safeNum(order.CGST)}, ${safeNum(order.SGST)},
          ${safeNum(order.TotalAmt)}, '${awbno}', '${order.TransactionType}', 'OrderBooked', ${safeNum(order.Total_GST)},
          ${safeNum(order.SubTotal)}, ${safeNum(VendorCommision)}, ${safeNum(Com_Amt)}, '${FullBillNo}', GETDATE(), GETDATE(), GETDATE(), 1
        )
      `;
      await pool.request().query(insertPickup);

      // update stock
      await pool
        .request()
        .query(
          `UPDATE lrstock SET awbno=awbno+1 WHERE code='${order.Vendor_code}'`
        );
      if (UserBill != 0) {
        await pool
          .request()
          .query(
            `UPDATE vendormast SET UsedBillNo=UsedBillNo+1 WHERE Vendor_code='${order.Vendor_code}'`
          );
      }
      await pool
        .request()
        .query(
          `UPDATE CustomerMast SET WalletBalance='${bal}', RedeemAmt='${redeem}' WHERE Customer_code='${order.Customer_COde}'`
        );

      // send SMS
      let msg = `Dear ${Vendor_Name} shipment is booked with Pickup Order No ${orderNo} by customer ${Customer_Name}.For any support mail us vendor@3plindia.com`;
      let smsUrl = `https://kutility.org/app/smsapi/index.php?key=3632ADD00E2B00&campaign=XXXXXX&routeid=7&type=text&contacts=${VendorPhoneNumber}&senderid=TPLMIL&msg=${encodeURIComponent(
        msg
      )}&template_id=1707173149152555382&pe_id=1501596440000054980`;
      await axios.get(smsUrl);

      response.message = "Data Saved Successfully";
      response.status = 0;
      response.count = 1;
      response.OrderNo = orderNo;
    } else {
      // COD / Non-Wallet Transaction
      let insertPickup = `
        INSERT INTO PickupEntry (
          Location_code, OrderNo, Customer_code, Shipper_Name, Consignee_Name,
          Consignee_Tel, Consignee_Pin, Bookdate, customer_tel, Mode_code, Destination_code,
          Origin_code, ActualWt, Vendor_Code1, Qty, VolumetricWt, ChargedWt, RatePerkg,
          FuelCharges, Rate, DcktCharges, FOVCharges, ODACharges, PickupCharges, COFCharges,
          DeliveryCharges, LoadingCharges, UnloadingCharges, CODCharges, FODCharges,
          HandlingCharges, PackingCharges, WareHousingCharges, DemurrageCharges, ShipHoldCharges,
          MallDelCharges, TimeSpecDElCharges, AppointmentDElCharges, SpecialDelCharges,
          OrderCancelCharges, AddressCorrectionCharges, ReattmptdelCharges, NDTCharges,
          UniounCharges, TransInsCharges, OtherCharges, IGSTPer, CGSTPer, SGSTPer,
          IGST, CGST, SGST, TotalAmt, Awbno, Transaction_Type, Status, Total_GST,
          Amount, Commission_Per, Commission_Amt, BillNo, BillDate, BillFrom, BillTo, BillGenerate
        ) VALUES (
          '${LocationCode}', '${orderNo}', '${order.Customer_COde}', '${order.Shipper_name}',
          '${order.Consignee_name}', '${order.Consignee_tel}', '${order.Consignee_Pin}',
          '${order.Booking_Date}', '${order.PhoneNo}', '${order.Mode_Code}', '${order.Destination_Code}',
          '${order.Origin_Code}', ${safeNum(order.Actual_Wt)}, '${order.Vendor_code}', ${safeNum(order.Qty)},
          ${safeNum(order.Vol_Wt)}, ${safeNum(order.Charg_Wt)}, ${safeNum(order.RatePerKG)}, ${safeNum(order.FuelCharges)},
          ${safeNum(order.FreightAmt)}, ${safeNum(order.DcktCharges)}, ${safeNum(order.FOVCharges)}, ${safeNum(order.ODACharges)},
          ${safeNum(order.PickupCharges)}, ${safeNum(order.COFCharges)}, ${safeNum(order.DeliveryCharges)},
          ${safeNum(order.LoadingCharges)}, ${safeNum(order.UnloadingCharges)}, ${safeNum(order.CODCharges)}, ${safeNum(order.FODCharges)},
          ${safeNum(order.HandlingCharges)}, ${safeNum(order.PackingCharges)}, ${safeNum(order.WareHousingCharges)}, ${safeNum(order.DemurrageCharges)},
          ${safeNum(order.ShipHoldCharges)}, ${safeNum(order.MallDelCharges)}, ${safeNum(order.TimeSpecDElCharges)}, ${safeNum(order.AppointmentDElCharges)},
          ${safeNum(order.SpecialDelCharges)}, ${safeNum(order.OrderCancelCharges)}, ${safeNum(order.AddressCorrectionCharges)}, ${safeNum(order.reattmptdelCharges)},
          ${safeNum(order.NDTCharges)}, ${safeNum(order.UniounCharges)}, ${safeNum(order.TransInsCharges)}, ${safeNum(order.OtherCharges)},
          ${safeNum(order.IGSTPer)}, ${safeNum(order.CGSTPer)}, ${safeNum(order.SGSTPer)}, ${safeNum(order.IGST)}, ${safeNum(order.CGST)}, ${safeNum(order.SGST)},
          ${safeNum(order.TotalAmt)}, '${awbno}', '${order.TransactionType}', 'OrderBooked', ${safeNum(order.Total_GST)},
          ${safeNum(order.SubTotal)}, ${safeNum(VendorCommision)}, ${safeNum(Com_Amt)}, '${FullBillNo}', GETDATE(), GETDATE(), GETDATE(), 1
        )
      `;
      await pool.request().query(insertPickup);

      await pool
        .request()
        .query(
          `UPDATE lrstock SET awbno=awbno+1 WHERE code='${order.Vendor_code}'`
        );
      if (UserBill != 0) {
        await pool
          .request()
          .query(
            `UPDATE vendormast SET UsedBillNo=UsedBillNo+1 WHERE Vendor_code='${order.Vendor_code}'`
          );
      }

      // send SMS
      let msg = `Dear ${Vendor_Name} shipment is booked with Pickup Order No ${orderNo} by customer ${order.Customer_COde}.For any support mail us vendor@3plindia.com`;
      let smsUrl = `https://kutility.org/app/smsapi/index.php?key=3632ADD00E2B00&campaign=XXXXXX&routeid=7&type=text&contacts=${VendorPhoneNumber}&senderid=TPLMIL&msg=${encodeURIComponent(
        msg
      )}&template_id=1707173149152555382&pe_id=1501596440000054980`;
      await axios.get(smsUrl);

      response.message = "Data Saved Successfully";
      response.status = 0;
      response.count = 1;
      response.OrderNo = orderNo;
    }

    return res.json(response);
  } catch (err) {
    console.error(err);
    response.message = err.message;
    response.status = 1;
    response.count = 0;
    return res.json(response);
  }
};


const BookCancel = async (req, res) => {
  const { Order_No, AwbNo, Customer_code } = req.body;
  let response = {
    message: "Booking Not Cancelled",
    status: 1,
    count: 0
  };

  try {
    const pool = await sql.connect(dbconfig);

    // Step 1: Check if booking exists
    const checkResult = await pool.request()
      .input('OrderNo', sql.NVarChar, Order_No)
      .input('AwbNo', sql.NVarChar, AwbNo)
      .input('CustomerCode', sql.VarChar, Customer_code)
      .query(`
        SELECT OrderNo, Awbno, Customer_Code, TotalAmt 
        FROM PickupEntry 
        WHERE (OrderNo = @OrderNo OR Awbno = @AwbNo)
          AND Customer_Code = @CustomerCode 
          AND Status = 'OrderBooked'
      `);

    if (checkResult.recordset.length > 0) {
      const booking = checkResult.recordset[0];
      const refundAmt = booking.TotalAmt;

      // Step 2: Cancel booking
      await pool.request()
        .input('OrderNo', sql.NVarChar, Order_No)
        .input('AwbNo', sql.NVarChar, AwbNo)
        .input('CustomerCode', sql.VarChar, Customer_code)
        .query(`
          UPDATE PickupEntry 
          SET Status = 'PickupCancel' 
          WHERE (OrderNo = @OrderNo OR Awbno = @AwbNo)
            AND Customer_Code = @CustomerCode 
            AND Status = 'OrderBooked'
        `);

      // Step 3: Refund wallet
      await pool.request()
        .input('RefundAmt', sql.Decimal(18, 2), refundAmt)
        .input('CustomerCode', sql.VarChar, Customer_code)
        .query(`
          UPDATE CustomerMast
          SET WalletBalance = WalletBalance + @RefundAmt,
              RedeemAmt = RedeemAmt - @RefundAmt
          WHERE Customer_Code = @CustomerCode
        `);

      response = {
        message: `Booking Cancelled & ₹${refundAmt} refunded to wallet`,
        status: 0,
        count: 1
      };
    } else {
      response.message = "No matching booked order found";
    }

  } catch (err) {
    console.error('BookingCancel Error:', err.message);
    response.message = err.message;
  }

  res.json(response);
};

const postOrdersWithStore = async (req, res) => {
  const order = req.body;
  let response = { message: "", status: 1, count: 0, OrderNo: null };

  try {
    let pool = await sql.connect(dbconfig);
    let result = await pool.request()
      .input("Customer_Code", sql.VarChar(50), order.Customer_COde)
      .input("Vendor_code", sql.VarChar(50), order.Vendor_code)
      .input("Shipper_name", sql.VarChar(200), order.Shipper_name)
      .input("Consignee_name", sql.VarChar(200), order.Consignee_name)
      .input("Consignee_tel", sql.VarChar(50), order.Consignee_tel)
      .input("Consignee_Pin", sql.VarChar(20), order.Consignee_Pin)
      .input("Booking_Date", sql.Date, order.Booking_Date)
      .input("PhoneNo", sql.VarChar(20), order.PhoneNo)
      .input("Mode_Code", sql.VarChar(50), order.Mode_Code)
      .input("Destination_Code", sql.VarChar(50), order.Destination_Code)
      .input("Origin_Code", sql.VarChar(50), order.Origin_Code)
      .input("Actual_Wt", sql.Decimal(18,2), order.Actual_Wt || 0)
      .input("Qty", sql.Int, order.Qty || 0)
      .input("Vol_Wt", sql.Decimal(18,2), order.Vol_Wt || 0)
      .input("Charg_Wt", sql.Decimal(18,2), order.Charg_Wt || 0)
      .input("RatePerKG", sql.Decimal(18,2), order.RatePerKG || 0)
      .input("FuelCharges", sql.Decimal(18,2), order.FuelCharges || 0)
      .input("FreightAmt", sql.Decimal(18,2), order.FreightAmt || 0)
      .input("DcktCharges", sql.Decimal(18,2), order.DcktCharges || 0)
      .input("FOVCharges", sql.Decimal(18,2), order.FOVCharges || 0)
      .input("ODACharges", sql.Decimal(18,2), order.ODACharges || 0)
      .input("PickupCharges", sql.Decimal(18,2), order.PickupCharges || 0)
      .input("COFCharges", sql.Decimal(18,2), order.COFCharges || 0)
      .input("DeliveryCharges", sql.Decimal(18,2), order.DeliveryCharges || 0)
      .input("LoadingCharges", sql.Decimal(18,2), order.LoadingCharges || 0)
      .input("UnloadingCharges", sql.Decimal(18,2), order.UnloadingCharges || 0)
      .input("CODCharges", sql.Decimal(18,2), order.CODCharges || 0)
      .input("FODCharges", sql.Decimal(18,2), order.FODCharges || 0)
      .input("HandlingCharges", sql.Decimal(18,2), order.HandlingCharges || 0)
      .input("PackingCharges", sql.Decimal(18,2), order.PackingCharges || 0)
      .input("WareHousingCharges", sql.Decimal(18,2), order.WareHousingCharges || 0)
      .input("DemurrageCharges", sql.Decimal(18,2), order.DemurrageCharges || 0)
      .input("ShipHoldCharges", sql.Decimal(18,2), order.ShipHoldCharges || 0)
      .input("MallDelCharges", sql.Decimal(18,2), order.MallDelCharges || 0)
      .input("TimeSpecDElCharges", sql.Decimal(18,2), order.TimeSpecDElCharges || 0)
      .input("AppointmentDElCharges", sql.Decimal(18,2), order.AppointmentDElCharges || 0)
      .input("SpecialDelCharges", sql.Decimal(18,2), order.SpecialDelCharges || 0)
      .input("OrderCancelCharges", sql.Decimal(18,2), order.OrderCancelCharges || 0)
      .input("AddressCorrectionCharges", sql.Decimal(18,2), order.AddressCorrectionCharges || 0)
      .input("reattmptdelCharges", sql.Decimal(18,2), order.reattmptdelCharges || 0)
      .input("NDTCharges", sql.Decimal(18,2), order.NDTCharges || 0)
      .input("UniounCharges", sql.Decimal(18,2), order.UniounCharges || 0)
      .input("TransInsCharges", sql.Decimal(18,2), order.TransInsCharges || 0)
      .input("OtherCharges", sql.Decimal(18,2), order.OtherCharges || 0)
      .input("IGSTPer", sql.Decimal(18,2), order.IGSTPer || 0)
      .input("CGSTPer", sql.Decimal(18,2), order.CGSTPer || 0)
      .input("SGSTPer", sql.Decimal(18,2), order.SGSTPer || 0)
      .input("IGST", sql.Decimal(18,2), order.IGST || 0)
      .input("CGST", sql.Decimal(18,2), order.CGST || 0)
      .input("SGST", sql.Decimal(18,2), order.SGST || 0)
      .input("TotalAmt", sql.Decimal(18,2), order.TotalAmt || 0)
      .input("TransactionType", sql.Int, order.TransactionType || 0)
      .input("Total_GST", sql.Decimal(18,2), order.Total_GST || 0)
      .input("SubTotal", sql.Decimal(18,2), order.SubTotal || 0)
      .output("OrderNo", sql.BigInt)
      .output("responseMessage", sql.NVarChar(500))
      .output("responseStatus", sql.Int)
      .output("SMSText", sql.NVarChar(500))
      .output("SMSPhone", sql.VarChar(20))
      .execute("Sp_PostOrders");

    response.message = result.output.responseMessage;
    response.status = result.output.responseStatus;
    response.OrderNo = result.output.OrderNo;
    response.count = response.status === 0 ? 1 : 0;

    // if success → send SMS
    if (response.status === 0 && result.output.SMSPhone) {
      let smsUrl = `https://kutility.org/app/smsapi/index.php?key=3632ADD00E2B00&campaign=XXXXXX&routeid=7&type=text&contacts=${result.output.SMSPhone}&senderid=TPLMIL&msg=${encodeURIComponent(result.output.SMSText)}&template_id=1707173149152555382&pe_id=1501596440000054980`;
      await axios.get(smsUrl);
    }

    return res.json(response);
  } catch (err) {
    console.error(err);
    return res.json({ message: err.message, status: 1, count: 0 });
  }
};


//correct code 23082025
const postOrders2 = async (req, res) => {
  const order = req.body;
  let response = {
    message: "",
    status: 1,
    count: 0,
    OrderNo: null,
  };

  // helper to handle null/undefined/empty → 0
  const safeNum = (val) =>
    val === null || val === undefined || val === "" ? 0 : val;

  try {
    let pool = await sql.connect(dbconfig);

    // 1. Take max orderno
    // let result = await pool
    //   .request()
    //   .query("SELECT ISNULL(MAX(Orderno),10000) AS Orderno FROM PickupEntry");
    // let orderno = result.recordset[0].Orderno;
    // let orderNo = orderno + 1;

    let orderNo;
    while (true) {
      orderNo = Math.floor(1000 + Math.random() * 9000); // random 4-digit
      let exists = await pool
        .request()
        .query(`SELECT COUNT(*) AS cnt FROM PickupEntry WHERE OrderNo='${orderNo}'`);
    
      if (exists.recordset[0].cnt === 0) {
        break; // unique orderNo found
      }
    }

    // 2. Check vendor stock
    let stock = await pool
      .request()
      .query(`SELECT awbno FROM lrstock WHERE code='${order.Vendor_code}'`);
    if (stock.recordset.length === 0) {
      response.message = "Right Now, This vendor is not available in service";
      return res.json(response);
    }
    let awbno = stock.recordset[0].awbno;

    // 3. Vendor details
    let vendorQuery = `
      SELECT SUBSTRING(l.location_code,1,3)
        + UPPER(SUBSTRING(v.vendor_code,1,3))
        + CAST(v.usedBillNo AS VARCHAR(10)) AS BillNo,
        v.Vendor_Name,
        l.location_code,
        v.commission,
        v.usedBillNo,
        v.Vendor_MobNo1
      FROM vendormast v
      JOIN locationmast l ON 1=1
      WHERE v.usedBillNo IS NOT NULL AND v.vendor_code='${order.Vendor_code}'`;

    let vendorRes = await pool.request().query(vendorQuery);
    let vendor = vendorRes.recordset[0];

    let BillNo = vendor.BillNo;
    let VendorPhoneNumber = vendor.Vendor_MobNo1;
    let Vendor_Name = vendor.Vendor_Name;
    let LocationCode = vendor.location_code;
    let UserBill = vendor.usedBillNo;
    let VendorCommision = parseFloat(vendor.commission);

    // 4. Financial year
    let now = new Date();
    let currentYear = now.getFullYear();
    let currentMonth = now.getMonth() + 1;
    let financialYearStart = currentMonth > 3 ? currentYear : currentYear - 1;
    let FinacialYr =
      (financialYearStart % 100).toString().padStart(2, "0") +
      ((financialYearStart + 1) % 100).toString().padStart(2, "0");
    let FullBillNo = BillNo + FinacialYr;

    let AmttoDeduct = (order.SubTotal / 100) * VendorCommision;
    let Com_Amt = order.TotalAmt - AmttoDeduct;

    // 5. Wallet Transaction
    if (order.TransactionType == 1) {
      let custRes = await pool
        .request()
        .query(
          `SELECT WalletBalance,RedeemAmt,Customer_Name FROM CustomerMast WHERE Customer_Code='${order.Customer_COde}'`
        );

      if (custRes.recordset.length === 0) {
        response.message = "Customer Not Registered";
        return res.json(response);
      }

      let customer = custRes.recordset[0];
      if (customer.WalletBalance < order.TotalAmt) {
        response.message = "Insufficient balance in wallet";
        return res.json(response);
      }

      let bal = customer.WalletBalance - order.TotalAmt;
      let redeem = customer.RedeemAmt + order.TotalAmt;
      let Customer_Name = customer.Customer_Name;

      // insert PickupEntry
      let insertPickup = `
        INSERT INTO PickupEntry (
          Location_code, OrderNo, Customer_code, Shipper_Name, Consignee_Name,
          Consignee_Tel, Consignee_Pin, Bookdate, customer_tel, Mode_code, Destination_code,
          Origin_code, ActualWt, Vendor_Code1, Qty, VolumetricWt, ChargedWt, RatePerkg,
          FuelCharges, Rate, DcktCharges, FOVCharges, ODACharges, PickupCharges, COFCharges,
          DeliveryCharges, LoadingCharges, UnloadingCharges, CODCharges, FODCharges,
          HandlingCharges, PackingCharges, WareHousingCharges, DemurrageCharges, ShipHoldCharges,
          MallDelCharges, TimeSpecDElCharges, AppointmentDElCharges, SpecialDelCharges,
          OrderCancelCharges, AddressCorrectionCharges, ReattmptdelCharges, NDTCharges,
          UniounCharges, TransInsCharges, OtherCharges, IGSTPer, CGSTPer, SGSTPer,
          IGST, CGST, SGST, TotalAmt, Awbno, Transaction_Type, Status, Total_GST,
          Amount, Commission_Per, Commission_Amt, BillNo, BillDate, BillFrom, BillTo, BillGenerate
        ) VALUES (
          '${LocationCode}', '${orderNo}', '${order.Customer_COde}', '${order.Shipper_name}',
          '${order.Consignee_name}', '${order.Consignee_tel}', '${order.Consignee_Pin}',
          '${order.Booking_Date}', '${order.PhoneNo}', '${order.Mode_Code}', '${order.Destination_Code}',
          '${order.Origin_Code}', ${safeNum(order.Actual_Wt)}, '${order.Vendor_code}', ${safeNum(order.Qty)},
          ${safeNum(order.Vol_Wt)}, ${safeNum(order.Charg_Wt)}, ${safeNum(order.RatePerKG)}, ${safeNum(order.FuelCharges)},
          ${safeNum(order.FreightAmt)}, ${safeNum(order.DcktCharges)}, ${safeNum(order.FOVCharges)}, ${safeNum(order.ODACharges)},
          ${safeNum(order.PickupCharges)}, ${safeNum(order.COFCharges)}, ${safeNum(order.DeliveryCharges)},
          ${safeNum(order.LoadingCharges)}, ${safeNum(order.UnloadingCharges)}, ${safeNum(order.CODCharges)}, ${safeNum(order.FODCharges)},
          ${safeNum(order.HandlingCharges)}, ${safeNum(order.PackingCharges)}, ${safeNum(order.WareHousingCharges)}, ${safeNum(order.DemurrageCharges)},
          ${safeNum(order.ShipHoldCharges)}, ${safeNum(order.MallDelCharges)}, ${safeNum(order.TimeSpecDElCharges)}, ${safeNum(order.AppointmentDElCharges)},
          ${safeNum(order.SpecialDelCharges)}, ${safeNum(order.OrderCancelCharges)}, ${safeNum(order.AddressCorrectionCharges)}, ${safeNum(order.reattmptdelCharges)},
          ${safeNum(order.NDTCharges)}, ${safeNum(order.UniounCharges)}, ${safeNum(order.TransInsCharges)}, ${safeNum(order.OtherCharges)},
          ${safeNum(order.IGSTPer)}, ${safeNum(order.CGSTPer)}, ${safeNum(order.SGSTPer)}, ${safeNum(order.IGST)}, ${safeNum(order.CGST)}, ${safeNum(order.SGST)},
          ${safeNum(order.TotalAmt)}, '${awbno}', '${order.TransactionType}', 'OrderBooked', ${safeNum(order.Total_GST)},
          ${safeNum(order.SubTotal)}, ${safeNum(VendorCommision)}, ${safeNum(Com_Amt)}, '${FullBillNo}', GETDATE(), GETDATE(), GETDATE(), 1
        )
      `;
      await pool.request().query(insertPickup);

      // update stock
      await pool
        .request()
        .query(
          `UPDATE lrstock SET awbno=awbno+1 WHERE code='${order.Vendor_code}'`
        );
      if (UserBill != 0) {
        await pool
          .request()
          .query(
            `UPDATE vendormast SET UsedBillNo=UsedBillNo+1 WHERE Vendor_code='${order.Vendor_code}'`
          );
      }
      await pool
        .request()
        .query(
          `UPDATE CustomerMast SET WalletBalance='${bal}', RedeemAmt='${redeem}' WHERE Customer_code='${order.Customer_COde}'`
        );

      // send SMS
      let msg = `Dear ${Vendor_Name} shipment is booked with Pickup Order No ${orderNo} by customer ${Customer_Name}.For any support mail us vendor@3plindia.com`;
      let smsUrl = `https://kutility.org/app/smsapi/index.php?key=3632ADD00E2B00&campaign=XXXXXX&routeid=7&type=text&contacts=${VendorPhoneNumber}&senderid=TPLMIL&msg=${encodeURIComponent(
        msg
      )}&template_id=1707173149152555382&pe_id=1501596440000054980`;
      await axios.get(smsUrl);

      response.message = "Data Saved Successfully";
      response.status = 0;
      response.count = 1;
      response.OrderNo = orderNo;
    } else {
      // COD / Non-Wallet Transaction
      let insertPickup = `
        INSERT INTO PickupEntry (
          Location_code, OrderNo, Customer_code, Shipper_Name, Consignee_Name,
          Consignee_Tel, Consignee_Pin, Bookdate, customer_tel, Mode_code, Destination_code,
          Origin_code, ActualWt, Vendor_Code1, Qty, VolumetricWt, ChargedWt, RatePerkg,
          FuelCharges, Rate, DcktCharges, FOVCharges, ODACharges, PickupCharges, COFCharges,
          DeliveryCharges, LoadingCharges, UnloadingCharges, CODCharges, FODCharges,
          HandlingCharges, PackingCharges, WareHousingCharges, DemurrageCharges, ShipHoldCharges,
          MallDelCharges, TimeSpecDElCharges, AppointmentDElCharges, SpecialDelCharges,
          OrderCancelCharges, AddressCorrectionCharges, ReattmptdelCharges, NDTCharges,
          UniounCharges, TransInsCharges, OtherCharges, IGSTPer, CGSTPer, SGSTPer,
          IGST, CGST, SGST, TotalAmt, Awbno, Transaction_Type, Status, Total_GST,
          Amount, Commission_Per, Commission_Amt, BillNo, BillDate, BillFrom, BillTo, BillGenerate
        ) VALUES (
          '${LocationCode}', '${orderNo}', '${order.Customer_COde}', '${order.Shipper_name}',
          '${order.Consignee_name}', '${order.Consignee_tel}', '${order.Consignee_Pin}',
          '${order.Booking_Date}', '${order.PhoneNo}', '${order.Mode_Code}', '${order.Destination_Code}',
          '${order.Origin_Code}', ${safeNum(order.Actual_Wt)}, '${order.Vendor_code}', ${safeNum(order.Qty)},
          ${safeNum(order.Vol_Wt)}, ${safeNum(order.Charg_Wt)}, ${safeNum(order.RatePerKG)}, ${safeNum(order.FuelCharges)},
          ${safeNum(order.FreightAmt)}, ${safeNum(order.DcktCharges)}, ${safeNum(order.FOVCharges)}, ${safeNum(order.ODACharges)},
          ${safeNum(order.PickupCharges)}, ${safeNum(order.COFCharges)}, ${safeNum(order.DeliveryCharges)},
          ${safeNum(order.LoadingCharges)}, ${safeNum(order.UnloadingCharges)}, ${safeNum(order.CODCharges)}, ${safeNum(order.FODCharges)},
          ${safeNum(order.HandlingCharges)}, ${safeNum(order.PackingCharges)}, ${safeNum(order.WareHousingCharges)}, ${safeNum(order.DemurrageCharges)},
          ${safeNum(order.ShipHoldCharges)}, ${safeNum(order.MallDelCharges)}, ${safeNum(order.TimeSpecDElCharges)}, ${safeNum(order.AppointmentDElCharges)},
          ${safeNum(order.SpecialDelCharges)}, ${safeNum(order.OrderCancelCharges)}, ${safeNum(order.AddressCorrectionCharges)}, ${safeNum(order.reattmptdelCharges)},
          ${safeNum(order.NDTCharges)}, ${safeNum(order.UniounCharges)}, ${safeNum(order.TransInsCharges)}, ${safeNum(order.OtherCharges)},
          ${safeNum(order.IGSTPer)}, ${safeNum(order.CGSTPer)}, ${safeNum(order.SGSTPer)}, ${safeNum(order.IGST)}, ${safeNum(order.CGST)}, ${safeNum(order.SGST)},
          ${safeNum(order.TotalAmt)}, '${awbno}', '${order.TransactionType}', 'OrderBooked', ${safeNum(order.Total_GST)},
          ${safeNum(order.SubTotal)}, ${safeNum(VendorCommision)}, ${safeNum(Com_Amt)}, '${FullBillNo}', GETDATE(), GETDATE(), GETDATE(), 1
        )
      `;
      await pool.request().query(insertPickup);

      await pool
        .request()
        .query(
          `UPDATE lrstock SET awbno=awbno+1 WHERE code='${order.Vendor_code}'`
        );
      if (UserBill != 0) {
        await pool
          .request()
          .query(
            `UPDATE vendormast SET UsedBillNo=UsedBillNo+1 WHERE Vendor_code='${order.Vendor_code}'`
          );
      }

      // send SMS
      let msg = `Dear ${Vendor_Name} shipment is booked with Pickup Order No ${orderNo} by customer ${order.Customer_COde}.For any support mail us vendor@3plindia.com`;
      let smsUrl = `https://kutility.org/app/smsapi/index.php?key=3632ADD00E2B00&campaign=XXXXXX&routeid=7&type=text&contacts=${VendorPhoneNumber}&senderid=TPLMIL&msg=${encodeURIComponent(
        msg
      )}&template_id=1707173149152555382&pe_id=1501596440000054980`;
      await axios.get(smsUrl);

      response.message = "Data Saved Successfully";
      response.status = 0;
      response.count = 1;
      response.OrderNo = orderNo;
    }

    return res.json(response);
  } catch (err) {
    console.error(err);
    response.message = err.message;
    response.status = 1;
    response.count = 0;
    return res.json(response);
  }
};

// const importEntry = async function (req, res) {
//     try {
//         let body= req.body;
//         let data = body.exelData;
//         let awbNo= body.awbNo
       
//         let pool = await sql.connect(dbconfig.config);
//         let findData;
//         let successCount = 0; 
//          if (operation ==''){
//             awbNo = (body.awbNo).substring(0, 3)
//        }
     
//         for (const row of data) {
//         findData = await pool.request()
//             .input('sessionLocationCode', sql.NVarChar(50),row.sessionLocationCode) 
//             // .input('AwbNo', sql.NVarChar(50),row.awbNo)
//             .input('AwbNo', sql.NVarChar(50), awbNo)
//             .input('bookDate', sql.NVarChar(50),row.bookDate)
//             .input("originCode", sql.NVarChar(50),row.originCode)
//             .input('customerCode', sql.NVarChar(50),row.customerCode)
//             .input('modeName', sql.NVarChar(50),row.modeName)
//             .input("destinationName", sql.NVarChar(50),row.destinationName)
//             .input('productName', sql.NVarChar(50),row.productName)
//             .input('weight', sql.NVarChar(50),row.weight)
//             .input("volumetricWt", sql.NVarChar(50),row.volumetricWt)
//             .input('qty', sql.NVarChar(50),row.qty)
//             .input('invoiceNo', sql.NVarChar(50),row.invNo)
//             .input("invValue", sql.Money,row.invValue)
//             .input('remark', sql.NVarChar(50),row.remark)
//             .input("ConsigneeName", sql.NVarChar(250),row.consigneeName)
//             .input('consigneeAdd1', sql.NVarChar(500),row.consigneeAdd1)
//             .input('consigneeAdd2', sql.NVarChar(500),row.consigneeAdd2)
//             .input("consigneeAdd3", sql.NVarChar(500),row.consigneeAdd3)
//             .input('consigneeAdd4', sql.NVarChar(500),row.consigneeAdd4)
//             .input('consigneePin', sql.NVarChar(50),row.pincode)
//             .input("vendorCode1", sql.NVarChar(50),row.vendorCode)
//             .input('vendorAwbNo1', sql.NVarChar(50),row.vendorAwbNo1)
//             .input('DOXSPX', sql.NVarChar(50),row.doxSpx)
//             .output('ResultStatus', sql.Int)
//             .output('ResultMessage', sql.NVarChar(255))
//             .execute('Sp_importEntry');
 
            
//             let status = findData.output.ResultStatus;
//             if (status === 1) {
//                 successCount++;
//             }                      
//     }
//     let status = findData.output.ResultStatus
//     let message = findData.output.ResultMessage

//     if(successCount == 0){
//        return res.send({ status: status, message: message }); 
//        }else{
//        return res.send({ status: 1, message: `In the Excel file ${successCount} rows have been successfully uploaded.`});
//        }
//     } catch (error) {
//         return res.status(500).send({ status: 0, message: error.message })
//     }
// }

const importEntry = async function (req, res) {
  try {
    const body = req.body;
    const data = body.exelData || [];
    const defaultAwbNo = body.awbNo || '';

    if (!Array.isArray(data) || data.length === 0) {
      return res.status(400).send({ status: 0, message: 'Excel data is empty or missing.' });
    }

    const pool = await sql.connect(dbconfig.config);
    let successCount = 0;
    let lastResult = { output: { ResultStatus: 0, ResultMessage: '' } };

    for (const row of data) {
      // AWB preference: row.awbNo > body.awbNo > empty string
      let awbToSend = row.awbNo && row.awbNo !== '' ? row.awbNo : defaultAwbNo;
      if (!awbToSend) awbToSend = '';

      // Convert invValue correctly
      const invValueParam =
        row.invValue === '' || row.invValue === undefined ? null : row.invValue;

      const request = pool
        .request()
        .input('sessionLocationCode', sql.NVarChar(50), row.sessionLocationCode || '')
        .input('AwbNo', sql.NVarChar(255), awbToSend)
        .input('bookDate', sql.NVarChar(50), row.bookDate || '')
        .input('originCode', sql.NVarChar(255), row.originCode || '')
        .input('customerCode', sql.NVarChar(255), row.customerCode || '')
        .input('modeName', sql.NVarChar(50), row.modeName || '')
        .input('destinationName', sql.NVarChar(50), row.destinationName || '')
        .input('productName', sql.NVarChar(50), row.productName || '')
        .input('weight', sql.NVarChar(50), row.weight || '')
        .input('volumetricWt', sql.NVarChar(50), row.volumetricWt || '')
        .input('qty', sql.NVarChar(50), row.qty || '')
        .input('invoiceNo', sql.NVarChar(50), row.invNo || '')
        .input('invValue', sql.Money, invValueParam)
        .input('remark', sql.NVarChar(255), row.remark || '')
        .input('ConsigneeName', sql.NVarChar(250), row.consigneeName || '')
        .input('consigneeAdd1', sql.NVarChar(500), row.consigneeAdd1 || '')
        .input('consigneeAdd2', sql.NVarChar(500), row.consigneeAdd2 || '')
        .input('consigneeAdd3', sql.NVarChar(500), row.consigneeAdd3 || '')
        .input('consigneeAdd4', sql.NVarChar(500), row.consigneeAdd4 || '')
        .input('consigneePin', sql.NVarChar(50), row.pincode || '')
        .input('vendorCode1', sql.NVarChar(50), row.vendorCode || '')
        .input('vendorAwbNo1', sql.NVarChar(50), row.vendorAwbNo1 || '')
        .input('DOXSPX', sql.NVarChar(50), row.doxSpx || '')
        .output('ResultStatus', sql.Int)
        .output('ResultMessage', sql.NVarChar(255));

      const findData = await request.execute('Sp_importEntry');
      lastResult = findData;

      const status = findData.output.ResultStatus;
      if (status === 1) successCount++;
    }

    const finalStatus = lastResult.output.ResultStatus || 0;
    const finalMessage = lastResult.output.ResultMessage || '';

    if (successCount === 0) {
      return res.send({ status: finalStatus, message: finalMessage || 'No rows were uploaded.' });
    } else {
      return res.send({
        status: 1,
        message: `In the Excel file ${successCount} rows have been successfully uploaded.`,
      });
    }
  } catch (error) {
    console.error('importEntry error:', error);
    return res.status(500).send({ status: 0, message: error.message || 'Server error' });
  }
};
const deleteImportEntry = async function (req, res) {
    try {
        let body = req.body;
        let pool = await sql.connect(dbconfig.config);
        let findData = await pool.request()
            .input('AwbNo', sql.NVarChar(255), body.awbno)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_deleteImportEntry');
            
            let status = findData.output.ResultStatus;
            let message = findData.output.ResultMessage;
            // let result = findData.recordset;
            // let totalCount = findData.recordsets[1]?.[0]?.TotalCount || 0;

            // if (!result || result.length === 0) {
            // return res.status(404).send({ status: 0, message: "Data not foundw" });
            // }
            

            return res.status(200).send({ status: status, message: message});

            } catch (error) {
            return res.status(500).send({ status: 0, message: error.message });
            }
};

const getShipperPin = async function (req, res) {
    try {
        let query = req.query;
        let pool = await sql.connect(dbconfig.config);
        let findData = await pool.request()
           .input('pin', sql.NVarChar(255), query.pinCode)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_getShipperPin');
            
            let status = findData.output.ResultStatus;
            let message = findData.output.ResultMessage;
            let result = findData.recordset;
            let totalCount = findData.recordsets[1]?.[0]?.TotalCount || 0;

            if (!result || result.length === 0) {
            return res.status(404).send({ status: 0, message: "Data not found" });
            }
            

            return res.status(200).send({ status: status, message: message, Data: result,});

            } catch (error) {
            return res.status(500).send({ status: 0, message: error.message });
            }
};
const getConsigneePin = async function (req, res) {
    try {
        let query = req.query;
        let pool = await sql.connect(dbconfig.config);
        let findData = await pool.request()
            .input('Consignee_Pin', sql.NVarChar(255), query.pinCode)
            .output('ResultStatus', sql.Int)
            .output('ResultMessage', sql.NVarChar(50))
            .execute('Sp_getConsigneePin');
            
            let status = findData.output.ResultStatus;
            let message = findData.output.ResultMessage;
            let result = findData.recordset;
            let totalCount = findData.recordsets[1]?.[0]?.TotalCount || 0;

            if (!result || result.length === 0) {
            return res.status(404).send({ status: 0, message: "Data not found" });
            }
            

            return res.status(200).send({ status: status, message: message, Data: result,});

            } catch (error) {
            return res.status(500).send({ status: 0, message: error.message });
            }
};




module.exports = { 
  generateOrder,
    AllGetApi,
    GetShip,
    GetPin,
    getConsignee,
    getAdminDashboard,
    getAdminLogin,
    AdminLogin,
    GetState,
    GetDestination,
    GetDestName,
    GetProduct,
    GetCustomer,
    GetProfile,
    GetLoginCust,
    GetVendor,
    PostVendorRate,
    postVendorRate,
    postCharges,
    postOrder,
    PostShipper,
    PostConsignee,
    PostCustomer,
    PostVolumetric,
    GetOTP,
    VerifyOTP,
    GetTrackResult,
    GetDashboard,
    GetDashboardV,
    GetIntransitC,
    GetDeliveredC,
    GetUnDeliveredC,
    GetIntransit,
    GetDelivered,
    GetUnDelivered,
    getOrderHistory,
    getPayDetail,
    getTransactionHistory,
    postTransaction,
    postTransactionC,
    getCheckCompanyCode,
    VendorRegister,
    getPickupBoyList,
    saveImage,
    PickupPendingData,
    PickupPendingDataByPickupBoyV,
    PickupPendingDataByPickupBoyE,
    // PickupDone,
    CancelDone,
    searchShipment,
    pickupGenerate,
    GetPickupBoyList,
    GetViewData,
    SearchDataByPickupBoy,
    SearchDataByPickupSheetNo,
    SearchDataByPickupDate,
    DeleteDataByPickupBoy,
    DeleteDataByPickupSheet,
    DeleteDataByPickupSheetDate,
    GetPODPending,
    UpdateRunSheet,
    getReason,
    getLogin,
    modifyPickup,
    removeAWBNO,
    getReportByStatus,
    getReportByDate,
    getStatusList,
    getVendorProfile,
    getVPickupData,
    getTransactionVendorHistory,
    postOtherChg,
    GetOtherChg,
    UpdateOtherChg,
    PostRate,
    PostInvoice,
    GST,
    GetVendorAllRate,
    GetVendorLoc,
    ModifyVRate,
    VRateDelete,
    GetCustInv,
    GetAdminLogin,
    
    NonActiveVendors,
    VendorActivate,
    StockInsert,
    GetAllVendorSales,
    GetPendingPayment,
    GetPaidPayment,
    PostPayment,
    GetCustWallet,
    GetCustTran,
    GetCustStatusByDate,
    GetCustStatusByVendor,
    PostEmployee,
    GetEmployee,
   // UpdateEmployee,

    deleteEmployee,
    getVendorRate,
    getAllVendorDetails,
    updateEmployee,
   // updateRunSheet,
    pickupDone,
    addVendore,
    GetAndDeleteVendor,
    CreateCustomer,
    GetAndDeleteCustomer,
    AllGetApi2v,
    DeleteDataByPickupBoys,
    DeleteDataByPickupSheets,
    DeleteDataByPickupSheetDates,
    GetLogin,
    modifyPickups,
    removeAWBNOs,
    getReportByDates,
    GetVendorLocs,
    ModifyVRates,
    PostRates,
    PostInvoices,
    VRateDeletes,
    GetAdminLogins,
    getAdminDashboards,
    VendorActivates,
    StockInserts,
    PostPayments,
    GetCustStatusByDates,
    PostEmployees,
    postChargess,
    postOrders,
   
    PostShippers,
    PostConsignees,
    PostVolumetrics,
    GetOTPs,
    VerifyOTPs,
    PostTransactionCs,
    VendorRegisters,
    PickupPendingDataByPickupBoyEs,
    SearchShipments,
    CancelDones,
    GSTs,
    BookingCancel,
    getNoStockIssued,
    BookingCancels,
    postOtherChgs,
    updateRunSheets,
    pickupGenerates,
    getTracking,
    GetTrackResults,
    ResetPasswordWithOTPB,
    ResetPasswordWithOTP, 
    BookCancel,
    postOrdersWithStore,
    importEntry,
    deleteImportEntry,
    getShipperPin,
    getConsigneePin
    

    

   
};
