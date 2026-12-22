<?php
$content = file_get_contents("src/pages/Schemes/SchemeCreate.tsx");
$search = '<Col md={2}>
                        <FormGroup className="mb-0">
                          <Label className="text-muted" style={{ fontWeight: 600, fontSize: "0.78rem", letterSpacing: "0.07em" }}>COMMISSION (₹)</Label>
                          <Input type="number" name="commission" value={form.commission} onChange={handleBasic} invalid={!!errors.commission} min={0} placeholder="e.g. 50" style={{ borderRadius: 8 }} />
                          <FormFeedback>{errors.commission}</FormFeedback>
                        </FormGroup>
                      </Col>';
$replace = '{/* <Col md={2}>
                        <FormGroup className="mb-0">
                          <Label className="text-muted" style={{ fontWeight: 600, fontSize: "0.78rem", letterSpacing: "0.07em" }}>COMMISSION (₹)</Label>
                          <Input type="number" name="commission" value={form.commission} onChange={handleBasic} invalid={!!errors.commission} min={0} placeholder="e.g. 50" style={{ borderRadius: 8 }} />
                          <FormFeedback>{errors.commission}</FormFeedback>
                        </FormGroup>
                      </Col> */}';
$content = str_replace($search, $replace, $content);
file_put_contents("src/pages/Schemes/SchemeCreate.tsx", $content);
